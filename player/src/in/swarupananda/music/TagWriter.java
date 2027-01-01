package in.swarupananda.music;

import java.io.*;
import java.util.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import com.mpatric.mp3agic.Mp3File;

/** Byte-preserving ID3 writer; refuses unsupported formats instead of risking audio. */
public final class TagWriter {
    static final String[] FIELDS={"title","artist","album","albumArtist","year","genre","track","disc","composer","comment"};
    static final String[] LABELS={"Title","Artist","Album","Album artist","Year","Genre","Track","Disc","Composer","Comment"};
    static final String[] IDS={"TIT2","TPE1","TALB","TPE2","TYER","TCON","TRCK","TPOS","TCOM","COMM"};
    static final int MAX_TAG=32*1024*1024;
    static final class Parsed {
        int version=3;long start=0,end=0;byte[] v1=null;
        final List<Frame> frames=new ArrayList<>();
    }
    static final class Frame {
        final String id;final byte[] raw;
        Frame(String id,byte[] raw){this.id=id;this.raw=raw;}
    }
    static int sync(byte[] a,int off) throws IOException {
        int n=0;for(int i=0;i<4;i++){int v=a[off+i]&255;if((v&128)!=0)throw new IOException("Invalid ID3 size");n=(n<<7)|v;}return n;
    }
    static byte[] syncBytes(int n){return new byte[]{(byte)((n>>21)&127),(byte)((n>>14)&127),(byte)((n>>7)&127),(byte)(n&127)};}
    static int big(byte[] a,int off) throws IOException {
        long n=0;for(int i=0;i<4;i++)n=(n<<8)|(a[off+i]&255);if(n>Integer.MAX_VALUE)throw new IOException("Invalid frame size");return (int)n;
    }
    static byte[] bigBytes(int n){return new byte[]{(byte)(n>>24),(byte)(n>>16),(byte)(n>>8),(byte)n};}
    static Parsed parse(File f) throws IOException {
        Parsed p=new Parsed();
        try(RandomAccessFile in=new RandomAccessFile(f,"r")){
            long len=in.length();p.end=len;
            if(len<10)throw new IOException("File too short");
            byte[] h=new byte[10];in.readFully(h);
            if(h[0]=='I'&&h[1]=='D'&&h[2]=='3'){
                p.version=h[3]&255;
                int flags=h[5]&255;
                if((p.version!=3&&p.version!=4)||flags!=0)throw new IOException("Unsupported ID3 tag version or flags; original left unchanged");
                int size=sync(h,6);
                if(size>MAX_TAG||size+10L>=len)throw new IOException("Invalid/oversized ID3 tag");
                p.start=10L+size;byte[] tag=new byte[size];in.readFully(tag);
                int at=0;
                while(at+10<=tag.length&&tag[at]!=0){
                    String id=new String(tag,at,4,StandardCharsets.US_ASCII);
                    if(!id.matches("[A-Z0-9]{4}"))throw new IOException("Unsupported malformed ID3 frame");
                    int count=p.version==4?sync(tag,at+4):big(tag,at+4);
                    if(count<=0||at+10L+count>tag.length)throw new IOException("Invalid frame length");
                    p.frames.add(new Frame(id,Arrays.copyOfRange(tag,at,at+10+count)));at+=10+count;
                }
                for(int i=at;i<tag.length;i++)if(tag[i]!=0)throw new IOException("Invalid ID3 padding");
            }
            if(len-p.start>=128){
                in.seek(len-128);byte[] tail=new byte[128];in.readFully(tail);
                if(tail[0]=='T'&&tail[1]=='A'&&tail[2]=='G'){p.v1=tail;p.end=len-128;}
            }
            if(p.end<=p.start)throw new IOException("No audio content");
        }
        return p;
    }
    static String frameId(String key,int version){
        if(key.equals("lyrics"))return "USLT";
        for(int i=0;i<FIELDS.length;i++)if(key.equals(FIELDS[i]))return key.equals("year")&&version==4?"TDRC":IDS[i];
        return null;
    }
    static Frame frame(String id,String value,int version)throws IOException{
        ByteArrayOutputStream data=new ByteArrayOutputStream();
        data.write(1); // Unicode UTF-16 with BOM (allowed in ID3v2.3 and v2.4).
        if(id.equals("COMM")){data.write(new byte[]{'e','n','g',(byte)0xff,(byte)0xfe,0,0});}
        if(id.equals("USLT")){data.write(new byte[]{'u','n','d',(byte)0xfe,(byte)0xff,0,0});}
        data.write(value.getBytes(StandardCharsets.UTF_16));
        byte[] b=data.toByteArray();
        ByteArrayOutputStream out=new ByteArrayOutputStream();
        out.write(id.getBytes(StandardCharsets.US_ASCII));out.write(version==4?syncBytes(b.length):bigBytes(b.length));out.write(0);out.write(0);out.write(b);
        return new Frame(id,out.toByteArray());
    }
    static String legacy(byte[] a,int off,int n){String s=new String(a,off,n,StandardCharsets.ISO_8859_1).trim();int z=s.indexOf(0);return z>=0?s.substring(0,z).trim():s;}
    static void setLegacy(byte[] a,int off,int n,String value){Arrays.fill(a,off,off+n,(byte)0);byte[] b=value.getBytes(StandardCharsets.ISO_8859_1);System.arraycopy(b,0,a,off,Math.min(n,b.length));}
    static void migrateLegacy(Parsed p,Map<String,String> edits)throws IOException {
        if(p.v1==null||p.start!=0)return;
        String[] keys={"title","artist","album","year","comment"};
        int[] off={3,33,63,93,97},n={30,30,30,4,(p.v1[125]==0&&p.v1[126]!=0)?28:30};
        for(int i=0;i<keys.length;i++){
            String value=legacy(p.v1,off[i],n[i]);
            if(!value.isEmpty()&&!edits.containsKey(keys[i]))p.frames.add(frame(frameId(keys[i],p.version),value,p.version));
        }
        if(p.v1[125]==0&&p.v1[126]!=0&&!edits.containsKey("track"))p.frames.add(frame("TRCK",String.valueOf(p.v1[126]&255),p.version));
        int genre=p.v1[127]&255;
        if(genre< com.mpatric.mp3agic.ID3v1Genres.GENRES.length&&!edits.containsKey("genre"))p.frames.add(frame("TCON",com.mpatric.mp3agic.ID3v1Genres.GENRES[genre],p.version));
    }
    static String description(Frame f,int offset) {
        byte[] b=f.raw;if(b.length<=offset||b.length<11)return "";
        int enc=b[10]&255;int end=offset;
        if(enc==0||enc==3){while(end<b.length&&b[end]!=0)end++;return new String(b,offset,end-offset,enc==0?StandardCharsets.ISO_8859_1:StandardCharsets.UTF_8).trim();}
        if(enc==1||enc==2){while(end+1<b.length&&(b[end]!=0||b[end+1]!=0))end+=2;return new String(b,offset,end-offset,enc==1?StandardCharsets.UTF_16:StandardCharsets.UTF_16BE).trim();}
        return "";
    }
    static Frame primaryLyrics(Parsed p){
        for(Frame f:p.frames)if(f.id.equals("USLT")&&f.raw.length>=16&&f.raw[8]==0&&f.raw[9]==0&&description(f,14).isEmpty())return f;
        return null;
    }
    static String lyricText(Frame f)throws IOException{
        if(f==null)return "";byte[] b=f.raw;
        if(b.length<15||b[8]!=0||b[9]!=0)throw new IOException("Unsupported lyric frame");
        int enc=b[10]&255,at=14;
        if(enc==0||enc==3){while(at<b.length&&b[at]!=0)at++;if(at>=b.length)throw new IOException("Missing lyric descriptor terminator");at++;return new String(b,at,b.length-at,enc==0?StandardCharsets.ISO_8859_1:StandardCharsets.UTF_8);}
        if(enc==1||enc==2){while(at+1<b.length&&(b[at]!=0||b[at+1]!=0))at+=2;if(at+1>=b.length)throw new IOException("Missing lyric descriptor terminator");at+=2;return new String(b,at,b.length-at,enc==1?StandardCharsets.UTF_16:StandardCharsets.UTF_16BE);}
        throw new IOException("Unsupported lyric encoding");
    }
    static String readLyrics(File f)throws Exception{
        AudioIntegrity.validateMp3(f);Parsed p=parse(f);Frame primary=primaryLyrics(p);if(primary!=null)return lyricText(primary);
        for(Frame frame:p.frames)if(frame.id.equals("USLT"))try{return lyricText(frame);}catch(IOException ignored){}
        return "";
    }
    static boolean replaceFrame(Frame f,Set<String> changed,Map<String,String> edits){
        // Preserve named comments and all other lyric variants.
        if(f.id.equals("USLT"))return false;
        if(f.id.equals("COMM")&&changed.contains("COMM"))return description(f,14).isEmpty();
        if(f.id.equals("TXXX")){
            String key=description(f,11).toLowerCase(Locale.ROOT).replaceAll("[ _-]","");
            for(String edited:edits.keySet())if(!edited.equals("lyrics")&&key.equals(edited.toLowerCase(Locale.ROOT)))return true;
            if(edits.containsKey("year")&&key.equals("date"))return true;
        }
        return changed.contains(f.id);
    }
    static void patchLegacy(byte[] a,Map<String,String> edits){
        if(a==null)return;
        if(edits.containsKey("title"))setLegacy(a,3,30,edits.get("title"));
        if(edits.containsKey("artist"))setLegacy(a,33,30,edits.get("artist"));
        if(edits.containsKey("album"))setLegacy(a,63,30,edits.get("album"));
        if(edits.containsKey("year"))setLegacy(a,93,4,edits.get("year"));
        if(edits.containsKey("comment"))setLegacy(a,97,(a[125]==0&&a[126]!=0)||edits.containsKey("track")?28:30,edits.get("comment"));
        if(edits.containsKey("track")){
            int track=0;try{track=Integer.parseInt(edits.get("track").split("/")[0]);}catch(Exception ignored){}
            if(track>0&&track<256){a[125]=0;a[126]=(byte)track;}
            else if(a[125]==0)a[126]=0;
        }
        if(edits.containsKey("genre")){
            int g=com.mpatric.mp3agic.ID3v1Genres.matchGenreDescription(edits.get("genre"));
            a[127]=(byte)(g<0?255:g);
        }
    }
    static byte[] digestRange(File f,long from,long to)throws Exception {
        MessageDigest d=MessageDigest.getInstance("SHA-256");
        try(RandomAccessFile in=new RandomAccessFile(f,"r")){in.seek(from);byte[] b=new byte[65536];long remain=to-from;while(remain>0){int n=in.read(b,0,(int)Math.min(b.length,remain));if(n<0)throw new EOFException();d.update(b,0,n);remain-=n;}}
        return d.digest();
    }
    static void validateAudio(File f)throws Exception {AudioIntegrity.validateMp3(f);new Mp3File(f.getAbsolutePath(),false);}
    public static void rewrite(File original,File output,Map<String,String> edits)throws Exception{
        if(original.getCanonicalPath().equals(output.getCanonicalPath()))throw new IOException("Output must be separate");
        if(edits.isEmpty())throw new IOException("No fields selected");
        validateAudio(original);
        Parsed p=parse(original);migrateLegacy(p,edits);
        final Set<String> changed=new HashSet<>();
        for(String key:edits.keySet()){
            String id=frameId(key,p.version);
            if(id==null)throw new IOException("Unsupported field "+key);
            changed.add(id);if(key.equals("year")){changed.add("TYER");changed.add("TDRC");}
        }
        ByteArrayOutputStream tag=new ByteArrayOutputStream();
        Frame lyric=edits.containsKey("lyrics")?primaryLyrics(p):null;
        String newLyric=edits.get("lyrics");
        if(newLyric!=null&&!newLyric.isEmpty())tag.write(frame("USLT",newLyric,p.version).raw);
        for(Frame f:p.frames)if(f!=lyric&&!replaceFrame(f,changed,edits))tag.write(f.raw);
        for(Map.Entry<String,String> e:edits.entrySet()){
            String val=e.getValue();if(!e.getKey().equals("lyrics")&&val!=null&&!val.isEmpty())tag.write(frame(frameId(e.getKey(),p.version),val,p.version).raw);
        }
        if(tag.size()>MAX_TAG)throw new IOException("Tag too large");
        patchLegacy(p.v1,edits);
        try(FileOutputStream out=new FileOutputStream(output);RandomAccessFile in=new RandomAccessFile(original,"r")){
            if(tag.size()>0){out.write(new byte[]{'I','D','3',(byte)p.version,0,0});out.write(syncBytes(tag.size()));tag.writeTo(out);}
            in.seek(p.start);long remaining=p.end-p.start;byte[] buf=new byte[65536];
            while(remaining>0){int n=in.read(buf,0,(int)Math.min(buf.length,remaining));if(n<0)throw new EOFException();out.write(buf,0,n);remaining-=n;}
            if(p.v1!=null)out.write(p.v1);
            out.flush();out.getFD().sync();
        }
        Parsed check=parse(output);validateAudio(output);
        if(edits.containsKey("lyrics")){String expected=edits.get("lyrics");String actual=lyricText(primaryLyrics(check));if(expected!=null&&!expected.isEmpty()&&!Objects.equals(expected,actual))throw new IOException("Embedded lyric verification failed");}
        if(!Arrays.equals(digestRange(original,p.start,p.end),digestRange(output,check.start,check.end)))throw new IOException("Audio verification failed; original not modified");
    }
}
