package in.swarupananda.music;
import java.io.*;
import java.nio.charset.StandardCharsets;
/** Read bounded local iTunes MP4 ©lyr metadata without rewriting MP4 atoms. */
final class LyricsReader {
    static final int MAX=1024*1024;
    static String readMp4(File file)throws IOException{
        long origin=AudioIntegrity.prefix(file).bytes;if(!AudioIntegrity.isMp4(file,origin))return "";
        try(RandomAccessFile r=new RandomAccessFile(file,"r")){return scan(r,origin,r.length(),0);}
    }
    static String scan(RandomAccessFile r,long from,long end,int level)throws IOException{
        if(level>6)return "";
        for(long at=from;at<end;){AudioIntegrity.Box b=AudioIntegrity.box(r,at,end);int t=b.type;String value="";
            if(t==0xa96c7972){for(long q=b.data;q<b.end;){AudioIntegrity.Box child=AudioIntegrity.box(r,q,b.end);if(child.type==AudioIntegrity.type("data")&&child.end-child.data>=8&&child.end-child.data-8<=MAX){r.seek(child.data);int kind=r.readInt()&0xffffff;r.readInt();byte[] text=new byte[(int)(child.end-child.data-8)];r.readFully(text);if(kind==1)return new String(text,StandardCharsets.UTF_8);if(kind==2)return new String(text,StandardCharsets.UTF_16BE);}q=child.end;}}
            else if(t==AudioIntegrity.type("moov")||t==AudioIntegrity.type("udta")||t==AudioIntegrity.type("ilst"))value=scan(r,b.data,b.end,level+1);
            else if(t==AudioIntegrity.type("meta")&&b.end-b.data>=4)value=scan(r,b.data+4,b.end,level+1);
            if(!value.isEmpty())return value;at=b.end;
        }return "";
    }
    static String localFile(InputStream in)throws IOException{
        if(in==null)throw new IOException("Cannot open lyric file");ByteArrayOutputStream data=new ByteArrayOutputStream();byte[] buf=new byte[8192];
        for(int n;(n=in.read(buf))!=-1;){if(data.size()+n>MAX)throw new IOException("Lyric text exceeds 1 MiB");data.write(buf,0,n);}
        byte[] bytes=data.toByteArray();if(bytes.length>=2&&((bytes[0]&255)==255&&(bytes[1]&255)==254||(bytes[0]&255)==254&&(bytes[1]&255)==255))return new String(bytes,StandardCharsets.UTF_16);
        int offset=bytes.length>=3&&(bytes[0]&255)==239&&(bytes[1]&255)==187&&(bytes[2]&255)==191?3:0;
        try{return StandardCharsets.UTF_8.newDecoder().decode(java.nio.ByteBuffer.wrap(bytes,offset,bytes.length-offset)).toString();}catch(java.nio.charset.CharacterCodingException e){throw new IOException("Use a UTF-8 or UTF-16 lyric text file",e);}
    }
}
