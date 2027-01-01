package in.swarupananda.music;
import java.io.*;
import java.nio.file.Files;
public final class UpdateSpecRegression {
 static void reject(int schema,String pkg,long code,String name,long size,String sha,String cert)throws Exception{
  try{new UpdateSpec(schema,pkg,code,name,size,sha,cert);throw new AssertionError("accepted invalid manifest");}catch(IOException expected){}
 }
 public static void main(String[] args)throws Exception{
  File f=File.createTempFile("update-test-",".apk");try{
   byte[] b=new byte[4096];for(int i=0;i<b.length;i++)b[i]=(byte)i;Files.write(f.toPath(),b);
   String sha=UpdateSpec.sha(f),pkg=UpdateSpec.PACKAGE,cert=UpdateSpec.CERT;
   UpdateSpec s=new UpdateSpec(1,pkg,14,"5.9",b.length,sha,cert);
   if(!s.matches(f))throw new AssertionError("valid file");
   b[0]=99;Files.write(f.toPath(),b);if(s.matches(f))throw new AssertionError("digest corruption");
   Files.write(f.toPath(),new byte[1024]);if(s.matches(f))throw new AssertionError("length corruption");
   reject(2,pkg,14,"5.9",4096,sha,cert);reject(1,"foreign.package",14,"5.9",4096,sha,cert);
   reject(1,pkg,-1,"5.9",4096,sha,cert);reject(1,pkg,Long.MAX_VALUE,"5.9",4096,sha,cert);
   reject(1,pkg,14,"bad version",4096,sha,cert);reject(1,pkg,14,"5.9",UpdateSpec.MAX_BYTES+1,sha,cert);
   reject(1,pkg,14,"5.9",1,sha,cert);reject(1,pkg,14,"5.9",4096,"INVALID",cert);reject(1,pkg,14,"5.9",4096,sha,sha);
   if(!UpdateSpec.MANIFEST.endsWith("/main/spandana/update.json")||!UpdateSpec.APK.endsWith("/main/spandana/releases/Spandana.apk"))throw new AssertionError("origin");
   System.out.println("PASS bounded manifest, owner origin, package/cert and file SHA/length validation");
  }finally{f.delete();}
 }
}
