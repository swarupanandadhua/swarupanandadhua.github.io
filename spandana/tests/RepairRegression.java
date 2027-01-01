package in.swarupananda.music;
import java.io.*;
import java.nio.file.*;
import java.util.*;

public final class RepairRegression {
    interface Action{void run()throws Exception;}
    static void check(boolean condition,String m){if(!condition)throw new AssertionError(m);}
    static void rejects(Action a,String msg)throws Exception{try{a.run();throw new AssertionError(msg);}catch(IOException expected){}}
    public static void main(String[] args)throws Exception{
        File original=new File(args[0]),output=new File(args[1]),tag=new File(args[2]);
        byte[] source=Files.readAllBytes(original.toPath());
        long prefix=AudioIntegrity.stripInjectedId3(original,output,tag);
        check(source.length-prefix==output.length(),"exact output extent");
        check(Arrays.equals(Arrays.copyOfRange(source,(int)prefix,source.length),Files.readAllBytes(output.toPath())),"recovered MP4 byte-for-byte");
        if(prefix>0)check(Arrays.equals(Arrays.copyOfRange(source,0,(int)prefix),Files.readAllBytes(tag.toPath())),"ID3 sidecar exact");
        check(Arrays.equals(source,Files.readAllBytes(original.toPath())),"original retained");
        rejects(()->AudioIntegrity.validateMp3(original),"AAC must not pass as MP3");
        System.out.println("PASS MP4 integrity, prefix "+prefix+" bytes removed/retained separately, original intact, false MP3 blocked");
        if(args.length>3){
            File genuine=new File(args[3]),bad=new File(args[4]),badMp3=new File(args[5]);
            check(AudioIntegrity.validateMp3(genuine)>=3,"valid MPEG MP3");
            rejects(()->AudioIntegrity.stripInjectedId3(bad,new File(args[6]),null),"invalid prefix accepted");
            rejects(()->AudioIntegrity.validateMp3(badMp3),"truncated MP3 accepted");
            System.out.println("PASS genuine MPEG MP3, invalid ID3 and MP3 corruption rejected");
        }
    }
}
