package in.swarupananda.music;

import java.io.*;
import java.util.*;

/** Format evidence independent of filename. Strict checks before any rewrite. */
final class AudioIntegrity {
    static final int MAX_ID3=32*1024*1024,MAX_BOXES=200000;
    static final class Prefix {final long bytes;Prefix(long n){bytes=n;}}
    static Prefix prefix(File file)throws IOException {
        try(RandomAccessFile r=new RandomAccessFile(file,"r")){
            if(r.length()<3)return new Prefix(0);
            if(r.readUnsignedByte()!='I'||r.readUnsignedByte()!='D'||r.readUnsignedByte()!='3')return new Prefix(0);
            if(r.length()<10)throw new IOException("Incomplete ID3 header");
            int version=r.readUnsignedByte();r.readUnsignedByte();int flags=r.readUnsignedByte();
            if(version<2||version>4||(flags&(version==2?0x3f:version==3?0x1f:0x0f))!=0)throw new IOException("Invalid ID3 header flags");
            int size=0;for(int i=0;i<4;i++){int b=r.readUnsignedByte();if((b&128)!=0)throw new IOException("Invalid ID3 length");size=(size<<7)|b;}
            long end=10L+size;if(size>MAX_ID3||end>=r.length())throw new IOException("ID3 extent outside file");
            if(version==4&&(flags&0x10)!=0){if(end+10>=r.length())throw new IOException("Truncated ID3 footer");r.seek(end);if(r.readUnsignedByte()!='3'||r.readUnsignedByte()!='D'||r.readUnsignedByte()!='I')throw new IOException("Invalid ID3 footer");int v=r.readUnsignedByte();r.readUnsignedByte();int f=r.readUnsignedByte();int n=0;for(int i=0;i<4;i++){int b=r.readUnsignedByte();if((b&128)!=0)throw new IOException("Invalid ID3 footer length");n=(n<<7)|b;}if(v!=version||f!=flags||n!=size)throw new IOException("ID3 footer mismatch");end+=10;}
            return new Prefix(end);
        }
    }
    static boolean isMp4(File file,long start)throws IOException {
        try(RandomAccessFile r=new RandomAccessFile(file,"r")){if(start<0||start+8>r.length())return false;r.seek(start+4);return r.readInt()==0x66747970;}
    }
    static final class Box {
        final long start,end,data;final int type;
        Box(long s,long e,long d,int t){start=s;end=e;data=d;type=t;}
    }
    static final class Mp4 {
        final List<long[]> mdat=new ArrayList<>();
        final List<Long> chunks=new ArrayList<>();
        int boxes;
    }
    static long u32(RandomAccessFile r)throws IOException{return r.readInt()&0xffffffffL;}
    static Box box(RandomAccessFile r,long start,long end)throws IOException {
        if(start<0||end-start<8)throw new IOException("Truncated MP4 box");
        r.seek(start);long n=u32(r);int type=r.readInt();long header=8;
        if(n==1){if(end-start<16)throw new IOException("Truncated extended MP4 box");n=r.readLong();header=16;}
        if(n==0)n=end-start;
        if(n<header||n>end-start)throw new IOException("Invalid MP4 box size");
        return new Box(start,start+n,start+header,type);
    }
    static int type(String s){return(s.charAt(0)<<24)|(s.charAt(1)<<16)|(s.charAt(2)<<8)|s.charAt(3);}
    static void children(RandomAccessFile r,long start,long end,Mp4 result,int depth)throws IOException {
        if(depth>8)throw new IOException("Unsupported nested container");
        for(long at=start;at<end;){Box b=box(r,at,end);if(++result.boxes>MAX_BOXES)throw new IOException("Too many MP4 boxes");
            if(b.type==type("stco")||b.type==type("co64")){
                int bytes=b.type==type("stco")?4:8;if(b.end-b.data<8)throw new IOException("Truncated chunk offset table");
                r.seek(b.data);r.readInt();long count=u32(r);if(count>MAX_BOXES||count*bytes!=b.end-b.data-8)throw new IOException("Invalid chunk offset table");
                if(result.chunks.size()+count>MAX_BOXES)throw new IOException("Too many MP4 offsets");
                for(int i=0;i<count;i++){long n=bytes==4?u32(r):r.readLong();if(n<0)throw new IOException("Invalid MP4 chunk offset");result.chunks.add(n);}
            }else if(b.type==type("moov")||b.type==type("trak")||b.type==type("mdia")||b.type==type("minf")||b.type==type("stbl"))children(r,b.data,b.end,result,depth+1);
            at=b.end;
        }
    }
    /** Offsets in injected-prefix files must match the embedded container, not physical input offsets. */
    static void verifyMp4(File file,long origin)throws IOException {
        if(!isMp4(file,origin))throw new IOException("Not an ISO MP4 ftyp container");
        try(RandomAccessFile r=new RandomAccessFile(file,"r")){
            long size=r.length();Mp4 p=new Mp4();boolean moov=false;
            for(long at=origin;at<size;){Box b=box(r,at,size);if(++p.boxes>MAX_BOXES)throw new IOException("Too many MP4 boxes");
                if(b.type==type("mdat"))p.mdat.add(new long[]{b.data-origin,b.end-origin});
                else if(b.type==type("moov")){if(moov)throw new IOException("Multiple MP4 metadata boxes");moov=true;children(r,b.data,b.end,p,1);}
                else if(b.type==type("moof"))throw new IOException("Fragmented MP4 repair is not supported");
                at=b.end;
            }
            if(!moov||p.mdat.isEmpty()||p.chunks.isEmpty())throw new IOException("Required MP4 media or chunk tables missing");
            for(long offset:p.chunks){boolean ok=false;for(long[] m:p.mdat)if(offset>=m[0]&&offset<m[1]){ok=true;break;}if(!ok)throw new IOException("MP4 chunk offsets do not match recovered container");}
        }
    }
    static void copyRange(File source,File output,long from,long to)throws IOException {
        if(source.getCanonicalFile().equals(output.getCanonicalFile()))throw new IOException("Repair output must be separate");
        try(RandomAccessFile r=new RandomAccessFile(source,"r");FileOutputStream out=new FileOutputStream(output)){
            if(from<0||to<from||to>r.length())throw new IOException("Invalid recovery range");r.seek(from);byte[] b=new byte[65536];long left=to-from;
            while(left>0){int n=r.read(b,0,(int)Math.min(left,b.length));if(n<=0)throw new EOFException("Incomplete recovery read");out.write(b,0,n);left-=n;}out.flush();out.getFD().sync();
        }
    }
    static long stripInjectedId3(File input,File output,File savedId3)throws IOException {
        long prefix=prefix(input).bytes;verifyMp4(input,prefix);copyRange(input,output,prefix,input.length());verifyMp4(output,0);
        if(prefix>0&&savedId3!=null)copyRange(input,savedId3,0,prefix);
        return prefix;
    }
    // MPEG Layer III headers must be contiguous, not a coincidental sync inside
    // a non-MP3 container. Reject free-format and unrecognized trailing bytes.
    static int frameLength(int h)throws IOException {
        if((h&0xffe00000)!=0xffe00000)throw new IOException("Missing MPEG frame sync");
        int version=(h>>>19)&3,layer=(h>>>17)&3,rateIndex=(h>>>10)&3,brIndex=(h>>>12)&15,pad=(h>>>9)&1;
        if(version==1||layer!=1||rateIndex==3||brIndex==0||brIndex==15||(h&3)==2)throw new IOException("Unsupported or invalid MPEG Layer III frame");
        int[][] br={{0,8,16,24,32,40,48,56,64,80,96,112,128,144,160},{0,32,40,48,56,64,80,96,112,128,160,192,224,256,320}};
        int rate=new int[]{44100,48000,32000}[rateIndex];if(version==2)rate/=2;else if(version==0)rate/=4;
        return (version==3?144:72)*br[version==3?1:0][brIndex]*1000/rate+pad;
    }
    static boolean findMp3Run(File file,long start)throws IOException {
        if(isMp4(file,start))return false;
        try(RandomAccessFile r=new RandomAccessFile(file,"r")){
            long limit=Math.min(r.length()-4,start+65536);
            for(long candidate=start;candidate<=limit;candidate++){
                r.seek(candidate);int h=r.readInt();
                if((h&0xffe00000)!=0xffe00000)continue;
                long at=candidate;int format=h&0x001e0c00,frames=0;
                try{while(frames<5&&at+4<=r.length()){r.seek(at);int header=r.readInt();int n=frameLength(header);if((header&0x001e0c00)!=format||at+n>r.length())break;at+=n;frames++;}}catch(IOException ignored){}
                if(frames>=5)return true;
            }
            return false;
        }
    }
    static int validateMp3(File file)throws IOException {
        long start=prefix(file).bytes;if(isMp4(file,start))throw new IOException("This file contains MP4/M4A, not MPEG MP3. Use Repair audio and save with .m4a.");
        try(RandomAccessFile r=new RandomAccessFile(file,"r")){
            long end=r.length();if(end-start>=128){r.seek(end-128);if(r.readUnsignedByte()=='T'&&r.readUnsignedByte()=='A'&&r.readUnsignedByte()=='G')end-=128;}
            int frames=0,format=-1;
            for(long at=start;at<end;){
                if(end-at<4)throw new IOException("Incomplete MP3 frame; use Repair audio");
                r.seek(at);int h=r.readInt();int n=frameLength(h);int fmt=h&0x001e0c00; // version, layer, sample rate
                if(format<0)format=fmt;else if(fmt!=format)throw new IOException("MPEG stream format changes; use Repair audio");
                if(n<4||n>end-at)throw new IOException("Truncated MPEG frame; use Repair audio");
                at+=n;frames++;
            }
            if(frames<3)throw new IOException("No verified continuous MPEG Layer III stream; use Repair audio");
            return frames;
        }
    }
}
