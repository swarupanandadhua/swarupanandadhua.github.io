package in.swarupananda.music;
import java.io.*;
import java.nio.file.*;
import java.util.*;
public final class M4aLyricRegression {
 static void expect(boolean v){if(!v)throw new AssertionError();}
 static void run(File original,File edited,String words)throws Exception{
  byte[] before=Files.readAllBytes(original.toPath());M4aLyricWriter.rewrite(original,edited,words);
  expect(Arrays.equals(before,Files.readAllBytes(original.toPath())));
  expect(words.equals(LyricsReader.readMp4(edited)));
  M4aLyricWriter.Layout a=M4aLyricWriter.inspect(original),b=M4aLyricWriter.inspect(edited);
  expect(a.chunks.equals(b.chunks));expect(Arrays.equals(TagWriter.digestRange(original,a.mdat.data,a.mdat.end),TagWriter.digestRange(edited,b.mdat.data,b.mdat.end)));
 }
 public static void main(String[] args)throws Exception{
  File original=new File(args[0]),out=new File(args[1]),updated=new File(args[2]);String words="বাংলা test\nसंस्कृतम्\nTest lyrics";
  run(original,out,words);run(out,updated,"Second replacement");
  File cleared=new File(updated.getParentFile(),"cleared-"+updated.getName());run(updated,cleared,"");
  for(int i=3;i<args.length;i++){File invalid=new File(args[i]);byte[] pre=Files.readAllBytes(invalid.toPath());boolean denied=false;try{M4aLyricWriter.rewrite(invalid,new File(updated.getParentFile(),"rejected.m4a"),words);}catch(Exception e){denied=true;}expect(denied);expect(Arrays.equals(pre,Files.readAllBytes(invalid.toPath())));}
  System.out.println("PASS M4A Unicode lyrics insert/update/delete, unchanged source, exact mdat and relative chunk offsets");
 }
}
