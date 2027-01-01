package in.swarupananda.music;
import java.util.regex.*;
final class WorkStatus {
    private static final Pattern COUNT=Pattern.compile("(?:^|\\s)(\\d+)\\s*/\\s*(\\d+)(?:\\D|$)");
    String title="",detail="";int current,total;boolean active;
    void begin(String message){active=true;title=message==null?"Working":message;detail=title;current=total=0;}
    void update(String message){if(!active||message==null)return;detail=message;Matcher m=COUNT.matcher(message);if(m.find())try{int n=Integer.parseInt(m.group(1)),max=Integer.parseInt(m.group(2));if(max>0&&n>0&&n<=max){current=n;total=max;}}catch(NumberFormatException ignored){}}
    String label(){return total>0?"File "+current+" of "+total:"Working…";}
    int completed(){return total==0?0:Math.max(0,current-1);}
    void end(){active=false;title=detail="";current=total=0;}
}
