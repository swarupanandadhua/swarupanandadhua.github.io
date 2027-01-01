package in.swarupananda.music;
import java.io.IOException;
public class PlatformCoverageRegression {
 static void check(long d,long in,long pcm,long out,boolean shouldPass)throws Exception{
  try{PlatformAudioValidator.checkCoverage(d,in,pcm,out);if(!shouldPass)throw new AssertionError("Unexpected acceptance");}
  catch(IOException e){if(shouldPass)throw e;}
 }
 public static void main(String[] a)throws Exception{
  check(293212993L,293180000L,293200000L,293180000L,true);
  check(293212993L,293180000L,10000000L,9990000L,false);
  check(293212993L,293180000L,293000000L,293000000L,true);
  check(1000000L,980000L,960000L,950000L,true);
  check(1000000L,980000L,100000L,90000L,false);
  check(0,3000000L,3000000L,2990000L,true);
  check(0,3000000L,1000000L,990000L,false);
  System.out.println("Platform decoded PCM coverage acceptance and truncation refusal passed");
 }
}
