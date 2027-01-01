package in.swarupananda.music;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
public class LyricsRegression {
 public static void main(String[] args)throws Exception{
  File src=new File(args[0]),one=new File(args[1]),two=new File(args[2]),m4a=new File(args[3]);String first="Original test words\nবাংলা\nसंस्कृतम्",second="New test words\nদ্বিতীয় পঙ্‌ক্তি";
  TagWriter.rewrite(src,one,Collections.singletonMap("lyrics",first));if(!first.equals(TagWriter.readLyrics(one)))throw new AssertionError("Initial lyric did not verify");
  TagWriter.rewrite(one,two,Collections.singletonMap("lyrics",second));if(!second.equals(TagWriter.readLyrics(two)))throw new AssertionError("Updated lyrics did not verify");
  TagWriter.Parsed a=TagWriter.parse(src),b=TagWriter.parse(two);
  if(!Arrays.equals(TagWriter.digestRange(src,a.start,a.end),TagWriter.digestRange(two,b.start,b.end)))throw new AssertionError("Compressed audio changed");
  if(!"Test MP4 lyrics".equals(LyricsReader.readMp4(m4a)))throw new AssertionError("MP4 lyrics missing");
  if(!second.equals(LyricsReader.localFile(new ByteArrayInputStream(second.getBytes(StandardCharsets.UTF_8)))))throw new AssertionError("UTF8 lyric read");
  if(!first.equals(LyricsReader.localFile(new ByteArrayInputStream(first.getBytes(StandardCharsets.UTF_16)))))throw new AssertionError("UTF16 lyric read");
  System.out.println("PASS local UTF-8 / UTF-16, multilingual MP3 lyric write and verify, original MPEG bytes, MP4 read");
 }
}
