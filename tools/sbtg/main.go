// sbtg: أداة تيليغرام صغيرة لإضافة Subtitle Builder — بتقرا وبتنزّل كل الوسائط جوّا منشور
// (منشور عادي، ألبوم، أو المنشورات الجديدة rich_message اللي فيها كذا فيديو وصورة برسالة وحدة).
// بتستعمل تسجيل دخول tdl الموجود (~/.tdl/data/default) قراءة بس — ما بتغيّر فيه إشي.
//
//	sbtg scan <url>              → JSON: {"items":[{"i":0,"kind":"video","dur":25,"size":..,"w":..,"h":..,"name":".."}]}
//	sbtg dl <url> <i|all> <dir>  → بتطبع "PCT 42.5" وهي بتنزّل، و"FILE <path>" لكل ملف خلص
package main

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"time"

	"github.com/gotd/td/session"
	"github.com/gotd/td/telegram"
	"github.com/gotd/td/telegram/downloader"
	"github.com/gotd/td/tg"
	bolt "go.etcd.io/bbolt"
)

// نفس تطبيق tdl («desktop») — الجلسة مربوطة فيه
const appID = 2040
const appHash = "b18441a1ff607e10a989891a5462e627"

type memStore struct{ data []byte }

func (m *memStore) LoadSession(context.Context) ([]byte, error) {
	if len(m.data) == 0 {
		return nil, session.ErrNotFound
	}
	return m.data, nil
}
func (m *memStore) StoreSession(_ context.Context, d []byte) error { m.data = d; return nil }

type kvData struct {
	session []byte
	peers   map[string][]byte
}

func tdlDB() string {
	if p := os.Getenv("SBTG_DB"); p != "" {
		return p
	}
	h, _ := os.UserHomeDir()
	return filepath.Join(h, ".tdl", "data", "default")
}

// منقرا نسخة من ملف tdl (حتى لو tdl شغّال وماسكه)
func readKV() (*kvData, error) {
	src := tdlDB()
	b, err := os.ReadFile(src)
	if err != nil {
		return nil, fmt.Errorf("ما لقيت تسجيل دخول تيليغرام (%s) — سجّل دخول من الإضافة أول", src)
	}
	// نسخ قديمة ضلّت من مرة انقطع فيها البرنامج (فيها تسجيل الدخول)
	if old, _ := filepath.Glob(filepath.Join(os.TempDir(), "sbtg-kv-*")); len(old) > 0 {
		for _, f := range old {
			if st, e := os.Stat(f); e == nil && time.Since(st.ModTime()) > 10*time.Minute {
				os.Remove(f)
			}
		}
	}
	tmp, err := os.CreateTemp("", "sbtg-kv-*")
	if err != nil {
		return nil, err
	}
	tmp.Write(b)
	tmp.Close()
	defer os.Remove(tmp.Name())
	db, err := bolt.Open(tmp.Name(), 0600, &bolt.Options{ReadOnly: true, Timeout: 3 * time.Second})
	if err != nil {
		return nil, err
	}
	defer db.Close()
	out := &kvData{peers: map[string][]byte{}}
	err = db.View(func(tx *bolt.Tx) error {
		return tx.ForEach(func(_ []byte, bk *bolt.Bucket) error {
			return bk.ForEach(func(k, v []byte) error {
				ks := string(k)
				if ks == "session" && out.session == nil {
					out.session = append([]byte(nil), v...)
				} else if strings.HasPrefix(ks, "peers:key:") {
					out.peers[ks] = append([]byte(nil), v...)
				}
				return nil
			})
		})
	})
	if out.session == nil {
		return nil, errors.New("ما في جلسة تيليغرام محفوظة — سجّل دخول من الإضافة أول")
	}
	return out, err
}

type item struct {
	I    int     `json:"i"`
	Kind string  `json:"kind"`
	Dur  float64 `json:"dur,omitempty"`
	Size int64   `json:"size,omitempty"`
	W    int     `json:"w,omitempty"`
	H    int     `json:"h,omitempty"`
	Name string  `json:"name,omitempty"`
	Msg  int     `json:"msg"`

	loc tg.InputFileLocationClass
	ext string
}

var reURL = regexp.MustCompile(`(?i)(?:t|telegram)\.me/(?:s/)?(c/)?([\w]+)/(\d+)`)

func resolve(ctx context.Context, api *tg.Client, kv *kvData, u string) (*tg.InputChannel, int, string, error) {
	m := reURL.FindStringSubmatch(u)
	if m == nil {
		return nil, 0, "", errors.New("رابط تيليغرام مش مفهوم")
	}
	id, _ := strconv.Atoi(m[3])
	if m[1] != "" { // قناة خاصة t.me/c/<id>/<msg>: الـ access hash من ذاكرة tdl
		cid, _ := strconv.ParseInt(m[2], 10, 64)
		var ah struct{ AccessHash int64 }
		if v, ok := kv.peers["peers:key:channel_:"+m[2]]; ok {
			json.Unmarshal(v, &ah)
		}
		return &tg.InputChannel{ChannelID: cid, AccessHash: ah.AccessHash}, id, "c" + m[2], nil
	}
	r, err := api.ContactsResolveUsername(ctx, &tg.ContactsResolveUsernameRequest{Username: m[2]})
	if err != nil {
		return nil, 0, "", fmt.Errorf("ما قدرت ألاقي القناة @%s: %v", m[2], err)
	}
	for _, c := range r.Chats {
		if ch, ok := c.(*tg.Channel); ok {
			return &tg.InputChannel{ChannelID: ch.ID, AccessHash: ch.AccessHash}, id, m[2], nil
		}
	}
	return nil, 0, "", errors.New("الرابط مش لقناة")
}

func getMsgs(ctx context.Context, api *tg.Client, ch *tg.InputChannel, ids []int) ([]*tg.Message, error) {
	in := make([]tg.InputMessageClass, len(ids))
	for k, x := range ids {
		in[k] = &tg.InputMessageID{ID: x}
	}
	res, err := api.ChannelsGetMessages(ctx, &tg.ChannelsGetMessagesRequest{Channel: ch, ID: in})
	if err != nil {
		return nil, err
	}
	var out []*tg.Message
	if mm, ok := res.(tg.ModifiedMessagesMessages); ok {
		for _, x := range mm.GetMessages() {
			if m, ok := x.(*tg.Message); ok {
				out = append(out, m)
			}
		}
	}
	return out, nil
}

func photoItem(p tg.PhotoClass, msg int) *item {
	ph, ok := p.(*tg.Photo)
	if !ok {
		return nil
	}
	best, bw, bh, bs := "", 0, 0, 0
	for _, s := range ph.Sizes {
		switch z := s.(type) {
		case *tg.PhotoSize:
			if z.W*z.H > bw*bh {
				best, bw, bh, bs = z.Type, z.W, z.H, z.Size
			}
		case *tg.PhotoSizeProgressive:
			if z.W*z.H > bw*bh {
				mx := 0
				for _, q := range z.Sizes {
					if q > mx {
						mx = q
					}
				}
				best, bw, bh, bs = z.Type, z.W, z.H, mx
			}
		}
	}
	if best == "" {
		return nil
	}
	return &item{Kind: "photo", W: bw, H: bh, Size: int64(bs), Msg: msg, ext: ".jpg",
		loc: &tg.InputPhotoFileLocation{ID: ph.ID, AccessHash: ph.AccessHash, FileReference: ph.FileReference, ThumbSize: best}}
}

func docItem(d tg.DocumentClass, msg int) *item {
	doc, ok := d.(*tg.Document)
	if !ok {
		return nil
	}
	it := &item{Kind: "file", Size: doc.Size, Msg: msg,
		loc: &tg.InputDocumentFileLocation{ID: doc.ID, AccessHash: doc.AccessHash, FileReference: doc.FileReference}}
	mt := strings.ToLower(doc.MimeType)
	switch {
	case strings.HasPrefix(mt, "video/"):
		it.Kind, it.ext = "video", ".mp4"
	case strings.HasPrefix(mt, "audio/"):
		it.Kind, it.ext = "audio", ".mp3"
	case strings.HasPrefix(mt, "image/"):
		it.Kind, it.ext = "photo", ".jpg"
	}
	for _, a := range doc.Attributes {
		switch z := a.(type) {
		case *tg.DocumentAttributeVideo:
			it.Kind, it.Dur, it.W, it.H = "video", z.Duration, z.W, z.H
			if it.ext == "" {
				it.ext = ".mp4"
			}
		case *tg.DocumentAttributeAudio:
			if it.Kind == "file" {
				it.Kind = "audio"
			}
			it.Dur = float64(z.Duration)
		case *tg.DocumentAttributeFilename:
			it.Name = z.FileName
			// الامتداد من اسم الملف على تيليغرام: حروف وأرقام بس (سطر جديد أو «:» كانوا يخربوا المسار وسطر FILE)
			if e := filepath.Ext(z.FileName); regexp.MustCompile(`^\.[A-Za-z0-9]{1,8}$`).MatchString(e) {
				it.ext = strings.ToLower(e)
			}
		}
	}
	if it.ext == "" {
		it.ext = ".bin"
	}
	return it
}

func mediaItems(m tg.MessageMediaClass, msg int) []*item {
	switch z := m.(type) {
	case *tg.MessageMediaPhoto:
		if p, ok := z.GetPhoto(); ok {
			if it := photoItem(p, msg); it != nil {
				if v, ok := z.GetVideo(); ok { // صورة حيّة: منزّل الفيديو
					if dv := docItem(v, msg); dv != nil {
						return []*item{dv}
					}
				}
				return []*item{it}
			}
		}
	case *tg.MessageMediaDocument:
		if d, ok := z.GetDocument(); ok {
			if it := docItem(d, msg); it != nil {
				return []*item{it}
			}
		}
	case *tg.MessageMediaPaidMedia:
		var out []*item
		for _, em := range z.ExtendedMedia {
			if e, ok := em.(*tg.MessageExtendedMedia); ok {
				out = append(out, mediaItems(e.Media, msg)...)
			}
		}
		return out
	}
	return nil
}

// ترتيب الوسائط حسب ترتيبها بالمنشور (البلوكات)، والباقي بالآخر
func blockOrder(bs []tg.PageBlockClass, out *[]int64) {
	for _, b := range bs {
		switch z := b.(type) {
		case *tg.PageBlockPhoto:
			*out = append(*out, z.PhotoID)
		case *tg.PageBlockVideo:
			*out = append(*out, z.VideoID)
		case *tg.PageBlockCollage:
			blockOrder(z.Items, out)
		case *tg.PageBlockSlideshow:
			blockOrder(z.Items, out)
		case *tg.PageBlockCover:
			blockOrder([]tg.PageBlockClass{z.Cover}, out)
		case *tg.PageBlockDetails:
			blockOrder(z.Blocks, out)
		}
	}
}

func richItems(r tg.RichMessage, msg int) []*item {
	var order []int64
	blockOrder(r.Blocks, &order)
	pos := map[int64]int{}
	for k, id := range order {
		if _, ok := pos[id]; !ok {
			pos[id] = k
		}
	}
	type kv struct {
		it *item
		p  int
	}
	var all []kv
	for _, d := range r.Documents {
		if it := docItem(d, msg); it != nil {
			p := 1 << 30
			if dd, ok := d.(*tg.Document); ok {
				if v, ok := pos[dd.ID]; ok {
					p = v
				}
			}
			all = append(all, kv{it, p})
		}
	}
	for _, ph := range r.Photos {
		if it := photoItem(ph, msg); it != nil {
			p := 1 << 30
			if pp, ok := ph.(*tg.Photo); ok {
				if v, ok := pos[pp.ID]; ok {
					p = v
				}
			}
			all = append(all, kv{it, p})
		}
	}
	sort.SliceStable(all, func(a, b int) bool { return all[a].p < all[b].p })
	out := make([]*item, len(all))
	for k := range all {
		out[k] = all[k].it
	}
	return out
}

func collect(ctx context.Context, api *tg.Client, ch *tg.InputChannel, id int) ([]*item, error) {
	ms, err := getMsgs(ctx, api, ch, []int{id})
	if err != nil {
		return nil, err
	}
	if len(ms) == 0 {
		return nil, errors.New("ما لقيت المنشور — يمكن انحذف أو القناة خاصة ومش مشترك فيها")
	}
	me := ms[0]
	group := []*tg.Message{me}
	if gid, ok := me.GetGroupedID(); ok && gid != 0 {
		var ids []int
		for x := id - 10; x <= id+10; x++ {
			if x > 0 {
				ids = append(ids, x)
			}
		}
		if around, err := getMsgs(ctx, api, ch, ids); err == nil {
			group = nil
			for _, m := range around {
				if g, ok := m.GetGroupedID(); ok && g == gid {
					group = append(group, m)
				}
			}
			sort.Slice(group, func(a, b int) bool { return group[a].ID < group[b].ID })
		}
	}
	var items []*item
	for _, m := range group {
		if r, ok := m.GetRichMessage(); ok {
			items = append(items, richItems(r, m.ID)...)
		}
		if md, ok := m.GetMedia(); ok {
			items = append(items, mediaItems(md, m.ID)...)
		}
	}
	for k := range items {
		items[k].I = k
	}
	return items, nil
}

type pctWriter struct {
	mu    sync.Mutex
	f     *os.File
	got   int64
	total int64
	last  time.Time
}

func (w *pctWriter) Write(p []byte) (int, error) {
	n, err := w.f.Write(p)
	w.tick(n)
	return n, err
}

// WriteAt: للتنزيل المتوازي (كذا قطعة بنفس الوقت، كل وحدة بمكانها بالملف)
func (w *pctWriter) WriteAt(p []byte, off int64) (int, error) {
	n, err := w.f.WriteAt(p, off)
	w.tick(n)
	return n, err
}

var lastBeat atomic.Int64

func beat() { lastBeat.Store(time.Now().UnixNano()) }

func (w *pctWriter) tick(n int) {
	beat()
	w.mu.Lock()
	defer w.mu.Unlock()
	w.got += int64(n)
	if w.total > 0 && time.Since(w.last) > 300*time.Millisecond {
		w.last = time.Now()
		fmt.Printf("PCT %.1f\n", float64(w.got)*100/float64(w.total))
	}
}

func safe(s string) string {
	return regexp.MustCompile(`[\\/:*?"<>|\x00-\x1f]+`).ReplaceAllString(s, "_")
}

func run(ctx context.Context, args []string) error {
	if len(args) < 2 {
		return errors.New("usage: sbtg scan <url> | sbtg dl <url> <i|all> <dir>")
	}
	kv, err := readKV()
	if err != nil {
		return err
	}
	client := telegram.NewClient(appID, appHash, telegram.Options{
		SessionStorage: &memStore{data: kv.session},
		NoUpdates:      true,
		Device:         telegram.DeviceConfig{DeviceModel: "Desktop", SystemVersion: "Windows 10", AppVersion: "5.13.1 x64", LangPack: "tdesktop", SystemLangCode: "en", LangCode: "en"},
	})
	return client.Run(ctx, func(ctx context.Context) error {
		api := client.API()
		ch, id, chName, err := resolve(ctx, api, kv, args[1])
		if err != nil {
			return err
		}
		items, err := collect(ctx, api, ch, id)
		if err != nil {
			return err
		}
		if args[0] == "scan" {
			if items == nil {
				items = []*item{}
			}
			b, _ := json.Marshal(map[string]any{"items": items})
			fmt.Println(string(b))
			return nil
		}
		if args[0] != "dl" || len(args) < 4 {
			return errors.New("usage: sbtg dl <url> <i|all> <dir>")
		}
		var pick []*item
		if args[2] == "all" {
			pick = items
		} else if args[2] == "v" { // أول فيديو (أو أول عنصر لو ما في فيديو)
			for _, it := range items {
				if it.Kind == "video" {
					pick = []*item{it}
					break
				}
			}
			if pick == nil && len(items) > 0 {
				pick = items[:1]
			}
		} else {
			k, _ := strconv.Atoi(args[2])
			if k < 0 || k >= len(items) {
				return fmt.Errorf("ما في عنصر رقم %d (المنشور فيه %d)", k, len(items))
			}
			pick = []*item{items[k]}
		}
		if len(pick) == 0 {
			return errors.New("المنشور ما فيه فيديو أو صورة بتنزل")
		}
		os.MkdirAll(args[3], 0755)
		d := downloader.NewDownloader()
		for _, it := range pick {
			base := fmt.Sprintf("tg-%s-%d-%d", safe(chName), it.Msg, it.I+1)
			if it.Name != "" {
				nm := safe(strings.TrimSuffix(it.Name, filepath.Ext(it.Name)))
				// حد الماك ٢٥٥ بايت لاسم الملف: الأسماء العربي الطويلة كانت تفشل
				for len(nm) > 120 {
					r := []rune(nm)
					nm = string(r[:len(r)-1])
				}
				base += "-" + nm
			}
			fp := filepath.Join(args[3], base+it.ext)
			if st, err := os.Stat(fp); err == nil && (it.Size == 0 || st.Size() == it.Size) {
				fmt.Println("FILE " + fp)
				continue
			}
			tmp := fp + ".part"
			f, err := os.Create(tmp)
			if err != nil {
				return err
			}
			w := &pctWriter{f: f, total: it.Size}
			// 8 قطع بنفس الوقت (أسرع بكتير من الترتيب)؛ إذا ما زبط (بعض السيرفرات) منرجع للتنزيل بالترتيب
			_, err = d.Download(api, it.loc).WithThreads(8).Parallel(ctx, w)
			if err != nil && ctx.Err() == nil {
				f.Truncate(0)
				f.Seek(0, 0)
				w.got = 0
				_, err = d.Download(api, it.loc).WithThreads(4).Stream(ctx, io.Writer(w))
			}
			f.Close()
			if err != nil {
				os.Remove(tmp)
				return fmt.Errorf("تنزيل العنصر %d: %v", it.I+1, err)
			}
			if err := os.Rename(tmp, fp); err != nil {
				return err
			}
			fmt.Println("PCT 100")
			fmt.Println("FILE " + fp)
		}
		return nil
	})
}

func main() {
	// المهلة على السكوت: 10 دقايق بلا ولا بايت = توقّف. التنزيل الطويل اللي ماشي ما بينقطع
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	beat()
	go func() {
		for range time.Tick(5 * time.Second) {
			if time.Since(time.Unix(0, lastBeat.Load())) > 10*time.Minute {
				cancel()
				return
			}
		}
	}()
	if err := run(ctx, os.Args[1:]); err != nil {
		fmt.Fprintln(os.Stderr, "ERR "+err.Error())
		os.Exit(1)
	}
}
