package in.swarupananda.music;
import java.nio.ByteBuffer;
import java.security.MessageDigest;
import java.util.Arrays;
public final class TrimIntegrityRegression {
 static void expect(boolean b){if(!b)throw new AssertionError();}
 static byte[] hash(byte[]... packets)throws Exception{
  MessageDigest d=MessageDigest.getInstance("SHA-256");
  for(byte[] p:packets){ByteBuffer b=ByteBuffer.allocateDirect(p.length+16);b.put(p);int pos=b.position();TrimIntegrity.hashPacket(d,b,p.length);expect(b.position()==pos);}
  return d.digest();
 }
 public static void main(String[] args)throws Exception{
  expect(TrimIntegrity.parseSeconds("1.234")==1234000L);expect(TrimIntegrity.parseSeconds("0")==0);
  for(String s:new String[]{"NaN","Infinity","-1","10000000"}){boolean ok=false;try{TrimIntegrity.parseSeconds(s);}catch(IllegalArgumentException e){ok=true;}expect(ok);}
  expect(TrimIntegrity.nextBoundary(6000000,12000000,8000000,true)==8000000);
  expect(TrimIntegrity.nextBoundary(6000000,12000000,5000000,true)==12000000);
  expect(TrimIntegrity.nextBoundary(6000000,12000000,8000000,false)==12000000);
  expect(TrimIntegrity.nextBoundary(11999999,12000000,12000001,true)==12000000);
  expect(TrimIntegrity.validRange(4000000,8000000,12000000));
  expect(!TrimIntegrity.validRange(8000000,4000000,12000000));expect(!TrimIntegrity.validRange(-1,1000000,12000000));expect(!TrimIntegrity.validRange(0,13000000,12000000));
  byte[] a={1,2},b={3,4};expect(Arrays.equals(hash(a,b),hash(a,b)));expect(!Arrays.equals(hash(a,b),hash(new byte[]{1,2,3,4})));
  expect(!Arrays.equals(hash(a,b),hash(b,a)));expect(!Arrays.equals(hash(a,b),hash(a,new byte[]{3,5})));
  System.out.println("PASS trim time parsing, keyframe fallback, range safety, packet count/boundary/order/content identity");
 }
}
