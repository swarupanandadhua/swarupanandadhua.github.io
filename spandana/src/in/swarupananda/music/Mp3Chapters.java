package in.swarupananda.music;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

/** Reads standard ID3 CHAP frames and writes exact sample-derived FFmetadata. */
final class Mp3Chapters {
    static final class Chapter {
        final long startMs,endMs;final String title;
        Chapter(long start,long end,String title){this.startMs=start;this.endMs=end;this.title=title;}
    }
    static String basename(String name){int dot=name.lastIndexOf('.');return (dot>0?name.substring(0,dot):name).replace('\r',' ').replace('\n',' ');}
    static String time(long ms){
        long sec=ms/1000;return sec>=3600?String.format(Locale.ROOT,"%d:%02d:%02d",sec/3600,(sec/60)%60,sec%60):String.format(Locale.ROOT,"%02d:%02d",sec/60,sec%60);
    }
    static String escape(String s){
        return s.replace("\\","\\\\").replace("=","\\=").replace(";","\\;").replace("#","\\#").replace("\r"," ").replace("\n"," ");
    }
    static long millis(long samples,int rate){return (samples*1000L+rate/2)/rate;}
    static Chapter fromSamples(long offset,long count,int rate,String filename){
        return new Chapter(millis(offset,rate),millis(offset+count,rate),basename(filename));
    }
    static String tracklist(List<Chapter> chapters){
        StringBuilder b=new StringBuilder();for(Chapter c:chapters){if(b.length()>0)b.append('\n');b.append(time(c.startMs)).append(" - ").append(c.title);}return b.toString();
    }
    static void writeMetadata(File file,List<Chapter> chapters) throws IOException {
        try(Writer w=new OutputStreamWriter(new FileOutputStream(file),StandardCharsets.UTF_8)){
            w.write(";FFMETADATA1\n");
            for(Chapter c:chapters){
                w.write("[CHAPTER]\nTIMEBASE=1/1000\nSTART="+c.startMs+"\nEND="+c.endMs+"\ntitle="+escape(c.title)+"\n");
            }
        }
    }
    // FLAC STREAMINFO's 36-bit total-samples field supplies exact normalized duration.
    static long flacSamples(File f,int expectedRate,int expectedChannels) throws IOException {
        try(DataInputStream in=new DataInputStream(new FileInputStream(f))){
            byte[] header=new byte[8];in.readFully(header);
            if(header[0]!='f'||header[1]!='L'||header[2]!='a'||header[3]!='C'||(header[4]&127)!=0||header[5]!=0||header[6]!=0||header[7]!=34)throw new IOException("Invalid normalized FLAC header");
            byte[] info=new byte[34];in.readFully(info);long value=0;for(int i=10;i<18;i++)value=(value<<8)|(info[i]&255);
            int rate=(int)((value>>>44)&0xfffff),channels=(int)((value>>>41)&7)+1;
            long samples=value&0xfffffffffL;
            if(rate!=expectedRate||channels!=expectedChannels||samples<=0)throw new IOException("Could not establish exact track duration");return samples;
        }
    }
    static int sync(byte[] b,int at) throws IOException {int n=0;for(int i=0;i<4;i++){int v=b[at+i]&255;if((v&128)!=0)throw new IOException("Invalid size");n=(n<<7)|v;}return n;}
    static long uint(byte[] b,int at){return ((long)(b[at]&255)<<24)|((long)(b[at+1]&255)<<16)|((long)(b[at+2]&255)<<8)|(b[at+3]&255);}
    static int frameSize(byte[] b,int at,int version) throws IOException {long n=version==4?sync(b,at):uint(b,at);if(n>Integer.MAX_VALUE)throw new IOException("Invalid chapter frame");return(int)n;}
    static String text(byte[] b,int start,int end){
        if(start>=end)return "";int encoding=b[start]&255;
        java.nio.charset.Charset charset=encoding==0?StandardCharsets.ISO_8859_1:encoding==1?StandardCharsets.UTF_16:encoding==2?StandardCharsets.UTF_16BE:StandardCharsets.UTF_8;
        return new String(b,start+1,end-start-1,charset).replace(String.valueOf((char)0),"");
    }
    static List<Chapter> read(InputStream source) throws IOException{
        ArrayList<Chapter> chapters=new ArrayList<>();DataInputStream in=new DataInputStream(source);byte[] h=new byte[10];try{in.readFully(h);}catch(EOFException e){return chapters;}
        if(h[0]!='I'||h[1]!='D'||h[2]!='3')return chapters;
        int version=h[3]&255;if((version!=3&&version!=4)||(h[5]&0x80)!=0)return chapters; // unsupported global unsynchronization
        int bytes=sync(h,6);if(bytes<=0||bytes>32*1024*1024)return chapters;
        byte[] b=new byte[bytes];in.readFully(b);int pos=0;
        if((h[5]&0x40)!=0){if(b.length<4)return chapters;pos=version==4?sync(b,0):4+frameSize(b,0,3);}
        while(pos+10<=b.length&&b[pos]!=0){
            String id=new String(b,pos,4,StandardCharsets.US_ASCII);int length=frameSize(b,pos+4,version);
            if(length<0||pos+10L+length>b.length)break;
            int begin=pos+10,end=begin+length;
            if(id.equals("CHAP")){
                int zero=begin;while(zero<end&&b[zero]!=0)zero++;
                if(zero+17<=end){
                    long start=uint(b,zero+1),stop=uint(b,zero+5);String title="";
                    int p=zero+17;
                    while(p+10<=end&&b[p]!=0){
                        String sub=new String(b,p,4,StandardCharsets.US_ASCII);int size=frameSize(b,p+4,version);
                        if(size<0||p+10L+size>end)break;
                        if(sub.equals("TIT2")){title=text(b,p+10,p+10+size);break;}p+=10+size;
                    }
                    if(title.isEmpty())title=new String(b,begin,zero-begin,StandardCharsets.ISO_8859_1);
                    if(start<=stop&&stop<=Integer.MAX_VALUE)chapters.add(new Chapter(start,stop,title));
                }
            }
            pos=end;
        }
        chapters.sort(new Comparator<Chapter>(){public int compare(Chapter a,Chapter b){return Long.compare(a.startMs,b.startMs);}});return chapters;
    }
}
