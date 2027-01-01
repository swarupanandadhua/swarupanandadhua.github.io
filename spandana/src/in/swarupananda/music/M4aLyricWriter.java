package in.swarupananda.music;

import java.io.*;
import java.nio.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

/** Conservative local ISO-BMFF lyrics edit. Never remuxes or decodes/re-encodes
 * packets. Supports only simple unfragmented single-mdat audio MP4 with local
 * data references and stco/co64 chunk offsets. Unknown structural layouts fail.
 */
final class M4aLyricWriter {
    static final int MAX_MOOV=32*1024*1024,MAX_TEXT=1024*1024,LYR=0xa96c7972;
    static final Set<String> CONTAINERS=new HashSet<>(Arrays.asList("moov","trak","mdia","minf","stbl","dinf","edts","udta","meta","ilst","tref","gmhd"));
    static final Set<String> LEAVES=new HashSet<>(Arrays.asList("mvhd","tkhd","mdhd","hdlr","smhd","vmhd","nmhd","gmin","text","elst","dref","stsd","stts","ctts","stsc","stsz","stz2","stco","co64","stss","sdtp","sgpd","sbgp","subs","padb","stdp","free","skip","chpl","chap","dpnd","cdsc","hinf","iods","pnot","name","kind"));
    static final class Node {
        final int type;final boolean extended;byte[] bytes,prefix=new byte[0];List<Node> children;
        Node(int type,boolean extended,byte[] bytes){this.type=type;this.extended=extended;this.bytes=bytes;}
        String name(){return new String(ByteBuffer.allocate(4).putInt(type).array(),StandardCharsets.ISO_8859_1);}
        Node one(String name)throws IOException{Node n=null;if(children!=null)for(Node c:children)if(c.type==AudioIntegrity.type(name)){if(n!=null)throw new IOException("Duplicate "+name+" box");n=c;}return n;}
        byte[] pack()throws IOException{
            ByteArrayOutputStream payload=new ByteArrayOutputStream();if(children!=null){payload.write(prefix);for(Node c:children)payload.write(c.pack());}else payload.write(bytes);
            byte[] b=payload.toByteArray();if(b.length>MAX_MOOV)throw new IOException("MP4 metadata too large");
            ByteArrayOutputStream out=new ByteArrayOutputStream();DataOutputStream d=new DataOutputStream(out);
            if(extended){d.writeInt(1);d.writeInt(type);d.writeLong(b.length+16L);}else{d.writeInt(b.length+8);d.writeInt(type);}d.write(b);return out.toByteArray();
        }
    }
    static Node leaf(String name,byte[] bytes){return new Node(AudioIntegrity.type(name),false,bytes);}
    static Node container(String name){Node n=leaf(name,new byte[0]);n.children=new ArrayList<>();return n;}
    static Node parse(ByteBuffer input,boolean metadataItem,int depth,int[] budget)throws IOException{
        if(depth>16||++budget[0]>200000||input.remaining()<8)throw new IOException("Unsupported MP4 box nesting or extent");
        int start=input.position();long size=input.getInt()&0xffffffffL;int type=input.getInt();boolean extended=size==1;int header=8;
        if(extended){if(input.remaining()<8)throw new IOException("Truncated extended box");size=input.getLong();header=16;}
        if(size<header||size>input.limit()-start||size>MAX_MOOV)throw new IOException("Unsupported MP4 metadata box size");
        int length=(int)size-header;byte[] data=new byte[length];input.get(data);Node n=new Node(type,extended,data);String name=n.name();
        if(metadataItem)return n;
        if(CONTAINERS.contains(name)){
            n.children=new ArrayList<>();ByteBuffer children=ByteBuffer.wrap(data);
            if(name.equals("meta")){if(children.remaining()<4)throw new IOException("Unsupported non-fullbox MP4 metadata");n.prefix=new byte[4];children.get(n.prefix);if(ByteBuffer.wrap(n.prefix).getInt()!=0)throw new IOException("Unsupported MP4 metadata flags");}
            while(children.hasRemaining())n.children.add(parse(children,name.equals("ilst"),depth+1,budget));
        }else if(!LEAVES.contains(name)&&!(depth>=2&&name.charAt(0)==0xa9))throw new IOException("Unsupported MP4 structural box "+name);
        return n;
    }
    static final class Layout {
        final AudioIntegrity.Box moov,mdat;final Node root;final long size;final List<Long> chunks=new ArrayList<>();
        Layout(AudioIntegrity.Box moov,AudioIntegrity.Box mdat,Node root,long size){this.moov=moov;this.mdat=mdat;this.root=root;this.size=size;}
    }
    static Layout inspect(File file)throws Exception{
        if(AudioIntegrity.prefix(file).bytes!=0)throw new IOException("Repair misplaced ID3 first; original unchanged");
        AudioIntegrity.verifyMp4(file,0);try(RandomAccessFile r=new RandomAccessFile(file,"r")){
            AudioIntegrity.Box moov=null,mdat=null;int ftyp=0;
            for(long at=0;at<r.length();){AudioIntegrity.Box b=AudioIntegrity.box(r,at,r.length());int t=b.type;
                if(t==AudioIntegrity.type("moov")){if(moov!=null)throw new IOException("Multiple moov boxes");moov=b;}
                else if(t==AudioIntegrity.type("mdat")){if(mdat!=null)throw new IOException("Multiple mdat boxes are not supported");mdat=b;}
                else if(t==AudioIntegrity.type("ftyp")){ftyp++;if(at!=0)throw new IOException("Unexpected ftyp location");}
                else if(t!=AudioIntegrity.type("free")&&t!=AudioIntegrity.type("skip")&&t!=AudioIntegrity.type("wide"))throw new IOException("Unsupported top-level MP4 box");
                at=b.end;
            }
            if(ftyp!=1||mdat==null||moov==null||moov.end-moov.start>Math.min(MAX_MOOV,Math.max(1024*1024,Runtime.getRuntime().maxMemory()/16)))throw new IOException("Unsupported MP4 layout");
            byte[] data=new byte[(int)(moov.end-moov.start)];r.seek(moov.start);r.readFully(data);
            ByteBuffer input=ByteBuffer.wrap(data);Node root=parse(input,false,0,new int[1]);if(input.hasRemaining()||!root.name().equals("moov"))throw new IOException("Invalid moov metadata");
            Layout layout=new Layout(moov,mdat,root,r.length());int audio=0;
            for(Node track:root.children)if(track.name().equals("trak")){
                Node mdia=track.one("mdia");if(mdia==null)throw new IOException("Missing media track structure");
                Node h=mdia.one("hdlr");if(h==null||h.bytes.length<12)throw new IOException("Missing track handler");
                int kind=ByteBuffer.wrap(h.bytes).getInt(8);
                if(kind==AudioIntegrity.type("soun"))audio++;
                else if(kind!=AudioIntegrity.type("text")&&kind!=AudioIntegrity.type("sbtl")&&kind!=AudioIntegrity.type("subt"))throw new IOException("Unsupported non-audio/chapter track; edit only ordinary M4A audio");
                Node minf=mdia.one("minf"),dinf=minf==null?null:minf.one("dinf"),dref=dinf==null?null:dinf.one("dref");
                if(dref==null)throw new IOException("Missing local data reference");verifyDref(dref);
                Node stbl=minf.one("stbl"),stsd=stbl==null?null:stbl.one("stsd");if(stsd==null)throw new IOException("Missing sample descriptions");verifyStsd(stsd);
            }
            if(audio==0)throw new IOException("No audio track");
            relativeChunks(root,layout,0,false);if(layout.chunks.isEmpty())throw new IOException("No local chunk offsets");return layout;
        }
    }
    static void verifyDref(Node dref)throws IOException{
        ByteBuffer b=ByteBuffer.wrap(dref.bytes);if(b.remaining()<20||b.getInt()!=0||b.getInt()!=1)throw new IOException("Unsupported external or multiple media data references");
        int size=b.getInt(),type=b.getInt(),flags=b.getInt();if(size!=12||type!=AudioIntegrity.type("url ")||flags!=1||b.hasRemaining())throw new IOException("Media reference is not self-contained");
    }
    static void verifyStsd(Node stsd)throws IOException{
        ByteBuffer b=ByteBuffer.wrap(stsd.bytes);if(b.remaining()<8||b.getInt()!=0)throw new IOException("Invalid sample descriptions");int count=b.getInt();if(count<=0||count>100)throw new IOException("Unsupported sample description count");
        for(int i=0;i<count;i++){
            int p=b.position();if(b.remaining()<16)throw new IOException("Truncated sample description");int n=b.getInt(),type=b.getInt();if(n<16||n>b.limit()-p)throw new IOException("Invalid sample description");
            if(type!=AudioIntegrity.type("mp4a")&&type!=AudioIntegrity.type("alac")&&type!=AudioIntegrity.type("text")&&type!=AudioIntegrity.type("tx3g"))throw new IOException("Unsupported or encrypted sample description");
            if((b.getShort(p+14)&0xffff)!=1)throw new IOException("Nonlocal sample data reference");b.position(p+n);
        }if(b.hasRemaining())throw new IOException("Unexpected sample-description trailing data");
    }
    static void relativeChunks(Node n,Layout l,long shift,boolean mutate)throws IOException {
        String name=n.name();
        if(name.equals("stco")||name.equals("co64")){
            boolean wide=name.equals("co64");ByteBuffer b=ByteBuffer.wrap(mutate?n.bytes.clone():n.bytes);if(b.remaining()<8||b.getInt()!=0)throw new IOException("Invalid chunk table");int count=b.getInt(),step=wide?8:4;if(count<=0||count>200000||(long)count*step!=b.remaining())throw new IOException("Invalid chunk count");
            for(int i=0;i<count;i++){int at=b.position();long offset=wide?b.getLong():b.getInt()&0xffffffffL;if(offset<l.mdat.data||offset>=l.mdat.end)throw new IOException("Chunk outside original mdat");
                if(mutate){long value=Math.addExact(offset,shift);if(value<0||(!wide&&value>0xffffffffL))throw new IOException("Chunk offset expansion would overflow");if(wide)b.putLong(at,value);else b.putInt(at,(int)value);}
                else l.chunks.add(offset-l.mdat.data);
            }if(mutate)n.bytes=b.array();
        }else if(n.children!=null&&!name.equals("ilst"))for(Node child:n.children)relativeChunks(child,l,shift,mutate);
    }
    static Node metadataList(Node root)throws IOException{
        Node udta=root.one("udta");if(udta==null){udta=container("udta");root.children.add(udta);}
        Node meta=udta.one("meta");
        if(meta==null){meta=container("meta");meta.prefix=new byte[4];ByteBuffer h=ByteBuffer.allocate(25);h.putInt(0).putInt(0).putInt(AudioIntegrity.type("mdir")).putInt(AudioIntegrity.type("appl")).putInt(0).putInt(0).put((byte)0);meta.children.add(leaf("hdlr",h.array()));udta.children.add(meta);}
        Node handler=meta.one("hdlr");if(handler==null||handler.bytes.length<12||ByteBuffer.wrap(handler.bytes).getInt(8)!=AudioIntegrity.type("mdir"))throw new IOException("Unsupported MP4 metadata handler");
        Node list=meta.one("ilst");if(list==null){list=container("ilst");meta.children.add(list);}return list;
    }
    static Node lyrics(String s)throws IOException{
        byte[] text=s.getBytes(StandardCharsets.UTF_8);if(text.length>MAX_TEXT)throw new IOException("Lyrics exceed 1 MiB");
        ByteBuffer data=ByteBuffer.allocate(8+text.length).putInt(1).putInt(0).put(text);
        Node child=leaf("data",data.array());Node lyrics=new Node(LYR,false,child.pack());return lyrics;
    }
    static void leafHashes(Node n,Map<String,Integer> hashes)throws Exception{
        String name=n.name();if(n.type==LYR||name.equals("stco")||name.equals("co64"))return;
        if(n.children!=null){for(Node c:n.children)leafHashes(c,hashes);}
        else{byte[] raw=n.pack();String digest=Base64.getEncoder().encodeToString(MessageDigest.getInstance("SHA-256").digest(raw));hashes.put(digest,hashes.getOrDefault(digest,0)+1);}
    }
    static void copyRange(RandomAccessFile in,FileOutputStream out,long from,long to)throws IOException{
        in.seek(from);byte[] buf=new byte[65536];for(long left=to-from;left>0;){int n=in.read(buf,0,(int)Math.min(left,buf.length));if(n<0)throw new EOFException();out.write(buf,0,n);left-=n;}
    }
    static void rewrite(File original,File output,String value)throws Exception{
        if(original.getCanonicalFile().equals(output.getCanonicalFile()))throw new IOException("M4A edit must use a separate file");
        Layout before=inspect(original);Map<String,Integer> prior=new HashMap<>();leafHashes(before.root,prior);
        Node list=metadataList(before.root);list.children.removeIf(n->n.type==LYR);
        if(value!=null&&!value.isEmpty())list.children.add(lyrics(value));
        byte[] packed=before.root.pack();long delta=packed.length-(before.moov.end-before.moov.start),shift=before.mdat.start>=before.moov.end?delta:0;
        if(shift!=0){relativeChunks(before.root,before,shift,true);packed=before.root.pack();}
        try(RandomAccessFile in=new RandomAccessFile(original,"r");FileOutputStream out=new FileOutputStream(output)){
            copyRange(in,out,0,before.moov.start);out.write(packed);copyRange(in,out,before.moov.end,in.length());out.flush();out.getFD().sync();
        }
        Layout after=inspect(output);if(output.length()!=before.size+delta||after.mdat.end-after.mdat.data!=before.mdat.end-before.mdat.data||!before.chunks.equals(after.chunks))throw new IOException("M4A chunk identity verification failed");
        if(!Arrays.equals(TagWriter.digestRange(original,before.mdat.data,before.mdat.end),TagWriter.digestRange(output,after.mdat.data,after.mdat.end)))throw new IOException("M4A packet data changed");
        Map<String,Integer> next=new HashMap<>();leafHashes(after.root,next);for(Map.Entry<String,Integer> e:prior.entrySet())if(next.getOrDefault(e.getKey(),0)<e.getValue())throw new IOException("Original metadata or chapter box changed");
        if(!Objects.equals(value==null?"":value,LyricsReader.readMp4(output)))throw new IOException("M4A lyric readback differs");
    }
}
