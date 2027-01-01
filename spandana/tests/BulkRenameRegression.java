package in.swarupananda.music;
import java.util.*;
public final class BulkRenameRegression {
 static void expect(boolean b){if(!b)throw new AssertionError();}
 static BulkRenamePlanner.Entry e(String id,String folder,String name){return new BulkRenamePlanner.Entry(id,folder,name,null);}
 static List<BulkRenamePlanner.Row> plan(BulkRenamePlanner.Mode mode,String a,String b,List<BulkRenamePlanner.Entry> src,List<BulkRenamePlanner.Entry> all){return BulkRenamePlanner.plan(src,all,mode,a,b);}
 static final BulkRenamePlanner.Mode PREFIX=BulkRenamePlanner.Mode.PREFIX,SUFFIX=BulkRenamePlanner.Mode.SUFFIX,LITERAL=BulkRenamePlanner.Mode.LITERAL,REGEX=BulkRenamePlanner.Mode.REGEX;
 public static void main(String[] args){
  List<BulkRenamePlanner.Entry> src=Arrays.asList(e("1","Music","বাংলা.MP3"),e("2","Pictures","photo.jpg"),e("3","Videos","clip.mkv"));
  List<BulkRenamePlanner.Row> rows=plan(PREFIX,"2027 ","",src,src);
  expect(rows.get(0).newName.equals("2027 বাংলা.MP3")&&rows.get(0).ready());expect(rows.get(1).newName.equals("2027 photo.jpg"));expect(rows.get(2).newName.equals("2027 clip.mkv"));
  rows=plan(SUFFIX," - edited","",src,src);expect(rows.get(2).newName.equals("clip - edited.mkv"));
  rows=plan(LITERAL,"photo","ছবি",src,src);expect(!rows.get(0).ready()&&rows.get(0).problem==null&&rows.get(1).newName.equals("ছবি.jpg"));
  rows=plan(REGEX,"(clip)","$1-new",src,src);expect(rows.get(2).newName.equals("clip-new.mkv"));
  rows=plan(REGEX,"(clip)","$9",src,src);expect(rows.get(2).problem!=null&&!rows.get(2).ready());
  boolean invalid=false;try{plan(REGEX,"[","x",src,src);}catch(IllegalArgumentException e){invalid=true;}expect(invalid);
  rows=plan(LITERAL,"photo","",src,src);expect(rows.get(1).problem!=null);
  rows=plan(PREFIX,"bad/","",src,src);expect(rows.get(0).problem!=null);
  rows=plan(PREFIX,"new ","",src,Arrays.asList(e("x","music","New বাংলা.mp3")));expect(!rows.get(0).ready()&&rows.get(0).problem!=null);
  rows=plan(PREFIX,"new ","",src,Arrays.asList(e("x","Other","New বাংলা.mp3")));expect(rows.get(0).ready());
  List<BulkRenamePlanner.Entry> twins=Arrays.asList(e("1","Music","x.mp3"),e("2","Music","y.mp3"));
  rows=plan(REGEX,"[xy]","z",twins,twins);expect(rows.get(0).problem!=null&&rows.get(1).problem!=null);
  rows=plan(LITERAL,"x","y",twins,twins);expect(rows.get(0).problem!=null&&!rows.get(0).ready());
  List<BulkRenamePlanner.Entry> different=Arrays.asList(e("1","Music","x.mp3"),e("2","Other","y.mp3"));
  rows=plan(REGEX,"[xy]","z",different,different);expect(rows.get(0).ready()&&rows.get(1).ready());
  char[] data=new char[190];Arrays.fill(data,'a');String old=new String(data)+"!.mp3";
  long begin=System.nanoTime();rows=plan(REGEX,"(a+)+$","x",Collections.singletonList(e("1","Music",old)),Collections.emptyList());
  expect(System.nanoTime()-begin<2_000_000_000L);expect(!rows.get(0).ready());
  System.out.println("PASS prefix/suffix, literal and bounded regex/capture groups, Unicode/extension, invalid names, unchanged and cross-folder/case-insensitive collision checks");
 }
}
