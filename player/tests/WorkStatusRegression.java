package in.swarupananda.music;
public final class WorkStatusRegression {
 static void expect(boolean b){if(!b)throw new AssertionError();}
 public static void main(String[] args){
  WorkStatus s=new WorkStatus();s.update("Saving 1 / 35…");expect(!s.active&&s.total==0);
  s.begin("Checking audio offline…");expect(s.active&&s.total==0&&s.completed()==0);
  s.update("Checking 1 / 35…");expect(s.current==1&&s.total==35&&s.completed()==0&&s.label().equals("File 1 of 35"));
  s.update("Checking 20 / 35…");expect(s.current==20&&s.completed()==19);
  s.update("Checking 99 / 35…");expect(s.current==20&&s.total==35);
  s.end();expect(!s.active&&s.total==0&&s.detail.isEmpty());
  s.begin("Saving separate repaired files…");expect(s.active&&s.total==0);s.update("Saving 35 / 35…");expect(s.completed()==34&&s.current==35);
  s.end();expect(!s.active&&s.completed()==0);System.out.println("PASS real background file count, invalid count refusal, phase reset and completion");
 }
}
