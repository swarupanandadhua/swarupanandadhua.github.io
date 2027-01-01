package in.swarupananda.music;

import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.*;
import java.util.regex.*;

/** Pure path-safe Finder-style name transformation and conservative collision planning. */
final class BulkRenamePlanner {
    enum Mode { PREFIX, SUFFIX, LITERAL, REGEX }
    static final int MAX_FILES=200,MAX_INPUT=256,MAX_FILENAME_BYTES=255;
    static final class Entry{
        final String id,folder,name,problem;
        Entry(String id,String folder,String name,String problem){this.id=id;this.folder=folder;this.name=name;this.problem=problem;}
    }
    static final class Row{
        final Entry entry;String newName,problem;
        Row(Entry e){entry=e;}
        boolean ready(){return problem==null&&newName!=null&&!newName.equals(entry.name);}
        String label(){return entry.name+" → "+(newName==null?"(unchanged)":newName)+(problem==null?(ready()?"":" — unchanged"):" — "+problem);}
    }
    static String key(String folder,String name){return Normalizer.normalize(folder,Normalizer.Form.NFC).toLowerCase(Locale.ROOT)+(char)0+Normalizer.normalize(name,Normalizer.Form.NFC).toLowerCase(Locale.ROOT);}
    static String extension(String name){int dot=name.lastIndexOf('.');return dot>0?name.substring(dot):"";}
    static String transform(String name,Mode mode,String a,String b,Pattern regex){
        String ext=extension(name),base=name.substring(0,name.length()-ext.length()),out;
        if(base.length()>1024)throw new IllegalArgumentException("Existing name is too long");
        switch(mode){
            case PREFIX:out=a+base;break;
            case SUFFIX:out=base+a;break;
            case LITERAL:out=base.replace(a,b);break;
            case REGEX:out=regex.matcher(new BoundedText(base)).replaceAll(b);break;
            default:throw new IllegalArgumentException("Unsupported rename mode");
        }
        if(out.equals(base))return name;
        if(!VisualNames.validStem(out)||out.getBytes(StandardCharsets.UTF_8).length+ext.getBytes(StandardCharsets.UTF_8).length>MAX_FILENAME_BYTES)throw new IllegalArgumentException("Invalid or oversized resulting basename");
        return out+ext;
    }
    static List<Row> plan(List<Entry> items,List<Entry> occupied,Mode mode,String a,String b){
        if(items.isEmpty()||items.size()>MAX_FILES)throw new IllegalArgumentException("Select 1–"+MAX_FILES+" files");
        if(a==null||b==null||a.length()>MAX_INPUT||b.length()>MAX_INPUT)throw new IllegalArgumentException("Input is limited to "+MAX_INPUT+" characters");
        if(mode!=Mode.REGEX&&a.isEmpty())throw new IllegalArgumentException("Enter text or find value");
        if(mode==Mode.REGEX&&a.isEmpty())throw new IllegalArgumentException("Enter a regular expression");
        Pattern regex=null;if(mode==Mode.REGEX)try{regex=Pattern.compile(a);}catch(PatternSyntaxException e){throw new IllegalArgumentException("Invalid regex: "+e.getDescription());}catch(StackOverflowError e){throw new IllegalArgumentException("Regex is too complex");}
        Map<String,Set<String>> existing=new HashMap<>();
        for(Entry e:occupied)if(e.folder!=null&&e.name!=null)existing.computeIfAbsent(key(e.folder,e.name),k->new HashSet<>()).add(e.id);
        for(Entry e:items)if(e.folder!=null&&e.name!=null)existing.computeIfAbsent(key(e.folder,e.name),k->new HashSet<>()).add(e.id);
        Map<String,List<Row>> targets=new HashMap<>();List<Row> rows=new ArrayList<>();
        for(Entry e:items){
            Row r=new Row(e);rows.add(r);if(e.problem!=null||e.folder==null){r.problem=e.problem==null?"Folder unavailable":e.problem;continue;}
            try{r.newName=transform(e.name,mode,a,b,regex);}
            catch(RegexLimit ex){r.problem="Regex time/complexity limit";continue;}
            catch(IllegalArgumentException|IndexOutOfBoundsException ex){r.problem=ex.getMessage()==null?"Invalid name or capture group":ex.getMessage();continue;}
            catch(StackOverflowError ex){r.problem="Regex is too complex";continue;}
            if(!r.ready())continue;
            String target=key(e.folder,r.newName);
            // Never swap names or reuse a name occupied at preview time, even
            // by another selected file scheduled to move.
            Set<String> ids=existing.get(target);
            if(ids!=null&&(ids.size()>1||!ids.contains(e.id)))r.problem="Name already exists in this folder";
            targets.computeIfAbsent(target,k->new ArrayList<>()).add(r);
        }
        for(List<Row> same:targets.values())if(same.size()>1)for(Row r:same)r.problem="Duplicate target within this batch";
        return rows;
    }
    static final class RegexLimit extends RuntimeException{}
    static final class Budget{long deadline=System.nanoTime()+50_000_000L;int calls;void check(){if(++calls>100000||(calls&63)==0&&System.nanoTime()>deadline)throw new RegexLimit();}}
    static final class BoundedText implements CharSequence{
        final String text;final int start,end;final Budget budget;
        BoundedText(String text){this(text,0,text.length(),new Budget());}
        BoundedText(String text,int start,int end,Budget budget){this.text=text;this.start=start;this.end=end;this.budget=budget;}
        public int length(){budget.check();return end-start;}
        public char charAt(int index){budget.check();if(index<0||index>=end-start)throw new IndexOutOfBoundsException();return text.charAt(start+index);}
        public CharSequence subSequence(int s,int e){budget.check();if(s<0||e<s||e>end-start)throw new IndexOutOfBoundsException();return new BoundedText(text,start+s,start+e,budget);}
        public String toString(){budget.check();return text.substring(start,end);}
    }
}
