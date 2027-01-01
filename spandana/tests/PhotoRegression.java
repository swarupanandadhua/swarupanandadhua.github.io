package in.swarupananda.music;
import java.util.Arrays;
public class PhotoRegression {
 static void check(boolean v){if(!v)throw new AssertionError();}
 static void arr(int[] a,int... b){check(Arrays.equals(a,b));}
 public static void main(String[] args){
  arr(PhotoGeometry.crop(4000,3000,0,0,1,1),0,0,4000,3000);
  arr(PhotoGeometry.crop(4000,3000,.25f,.1f,.75f,.9f),1000,300,2000,2400);
  arr(PhotoGeometry.crop(1,1,.8f,.8f,1,1),0,0,1,1);
  arr(PhotoGeometry.crop(600,800,.1f,.25f,.6f,.75f),60,200,300,400);
  arr(PhotoGeometry.output(300,400,0,1000000),300,400);
  arr(PhotoGeometry.output(300,400,600,1000000),600,800);
  arr(PhotoGeometry.output(300,400,150,1000000),150,200);
  boolean rejected=false;try{PhotoGeometry.output(300,400,8192,1000000);}catch(IllegalArgumentException e){rejected=true;}check(rejected);
  rejected=false;try{PhotoGeometry.crop(4000,3000,0,.5f,1,.4f);}catch(IllegalArgumentException e){rejected=true;}check(rejected);
  for(String n:new String[]{"Family photo","ছবি","holiday.2027"})check(VisualNames.validStem(n));
  for(String n:new String[]{"","..",".hidden","a/b","a\\b","a:b","a?","a.","a\n"})check(!VisualNames.validStem(n));
  System.out.println("Photo geometry, dimensions, bounds, rename validation passed");
 }
}
