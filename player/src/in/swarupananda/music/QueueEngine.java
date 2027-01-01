package in.swarupananda.music;
import java.util.*;

final class QueueEngine {
    final ArrayList<String> base=new ArrayList<>(),order=new ArrayList<>();
    int index=-1, repeat=0; boolean shuffle=false;
    private final Random random=new Random();
    String current(){return index>=0&&index<order.size()?order.get(index):null;}
    void set(List<String> ids,String start){
        base.clear();for(String id:ids)if(!base.contains(id))base.add(id);
        rebuild(start);
    }
    void rebuild(String current){
        order.clear();order.addAll(base);
        if(shuffle){Collections.shuffle(order,random);if(current!=null&&order.remove(current))order.add(0,current);}
        index=order.isEmpty()?-1:current==null?0:Math.max(0,order.indexOf(current));
    }
    void toggleShuffle(){String current=current();shuffle=!shuffle;rebuild(current);}
    String next(boolean automatic){
        if(order.isEmpty())return null;
        if(automatic&&repeat==1)return current();
        if(index+1<order.size()){index++;return current();}
        if(repeat==2){if(shuffle&&order.size()>1){String old=current();Collections.shuffle(order,random);if(order.get(0).equals(old))Collections.swap(order,0,1);}index=0;return current();}
        return null;
    }
    String previous(){if(order.isEmpty())return null;if(index>0)index--;else if(repeat==2)index=order.size()-1;return current();}
}
