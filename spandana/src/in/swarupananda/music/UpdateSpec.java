package in.swarupananda.music;
import java.io.*;
import java.security.MessageDigest;
import java.util.Locale;

/** Fixed owner-controlled origin, strict update identity and bounded byte verification. */
final class UpdateSpec {
    static final String PACKAGE="in.swarupananda.music";
    static final String CERT="d729881bb39c90a034454807d9d883a9adbf1ccb1a592c465e6c4552e063d967";
    static final String BASE="https://raw.githubusercontent.com/swarupanandadhua/swarupanandadhua.github.io/main/spandana/";
    static final String MANIFEST=BASE+"update.json", APK=BASE+"releases/Spandana.apk";
    static final long MAX_BYTES=32L*1024*1024;
    final long code,bytes; final String name,sha;
    UpdateSpec(int schema,String pkg,long code,String name,long bytes,String sha,String cert) throws IOException {
        if(schema!=1||!PACKAGE.equals(pkg)||code<=0||code>Integer.MAX_VALUE||name==null||!name.matches("[0-9]+(\\.[0-9]+){1,3}")||name.length()>24||
            bytes<1024||bytes>MAX_BYTES||!hex(sha)||!CERT.equals(cert))throw new IOException("Invalid update manifest");
        this.code=code;this.name=name;this.bytes=bytes;this.sha=sha;
    }
    static boolean hex(String s){return s!=null&&s.matches("[0-9a-f]{64}");}
    static String hex(byte[] b){StringBuilder s=new StringBuilder(b.length*2);for(byte x:b)s.append(String.format(Locale.ROOT,"%02x",x&255));return s.toString();}
    static String sha(File f)throws Exception{MessageDigest md=MessageDigest.getInstance("SHA-256");try(InputStream in=new FileInputStream(f)){byte[] buf=new byte[32768];int n;while((n=in.read(buf))!=-1)md.update(buf,0,n);}return hex(md.digest());}
    boolean matches(File f)throws Exception{return f.isFile()&&f.length()==bytes&&sha.equals(sha(f));}
}
