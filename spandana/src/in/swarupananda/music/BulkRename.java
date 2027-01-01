package in.swarupananda.music;

import android.app.AlertDialog;
import android.content.*;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.view.View;
import android.widget.*;
import java.io.*;
import java.util.*;

/** Batch filename-only changes for indexed local media. No file content writes. */
final class BulkRename {
    final MainActivity a;final List<Uri> inputs;
    BulkRename(MainActivity a,Collection<Uri> inputs){this.a=a;this.inputs=new ArrayList<>(new LinkedHashSet<>(inputs));}
    static final class Record{
        final Uri uri;final String volume,parent,id,name;final boolean scoped;
        Record(Uri u,String v,String parent,String id,String name,boolean scoped){uri=u;volume=v;this.parent=parent;this.id=id;this.name=name;this.scoped=scoped;}
        String folder(){return volume+"|"+parent;}
        BulkRenamePlanner.Entry entry(){return new BulkRenamePlanner.Entry(id,folder(),name,null);}
    }
    void open(){
        if(a.bulkBusy())return;
        if(inputs.isEmpty()||inputs.size()>BulkRenamePlanner.MAX_FILES){a.showReport("Bulk rename",Collections.singletonList("Select 1–"+BulkRenamePlanner.MAX_FILES+" files."));return;}
        LinearLayout body=a.column();a.pad(body,14,6,14,6);
        body.addView(a.text("Change the filename only, keeping its extension and file bytes. Preview all names before any change.",13,MainActivity.MUTED,false));
        RadioGroup modes=new RadioGroup(a);RadioButton add=new RadioButton(a),replace=new RadioButton(a);add.setId(View.generateViewId());replace.setId(View.generateViewId());add.setText("Add text");replace.setText("Find & replace");modes.addView(add);modes.addView(replace);modes.check(add.getId());body.addView(modes);
        Spinner side=new Spinner(a);ArrayAdapter<String> sides=new ArrayAdapter<>(a,android.R.layout.simple_spinner_dropdown_item,new String[]{"Before name","After name"});side.setAdapter(sides);body.addView(side);
        EditText first=new EditText(a);first.setSingleLine(true);first.setHint("Text to add");body.addView(first);
        EditText second=new EditText(a);second.setSingleLine(true);second.setHint("Replace with (blank removes text)");second.setVisibility(View.GONE);body.addView(second);
        CheckBox regex=new CheckBox(a);regex.setText("Use regex (Java Pattern; $1 capture groups)");regex.setVisibility(View.GONE);body.addView(regex);
        modes.setOnCheckedChangeListener((g,id)->{boolean finding=id==replace.getId();first.setHint(finding?"Find":"Text to add");side.setVisibility(finding?View.GONE:View.VISIBLE);second.setVisibility(finding?View.VISIBLE:View.GONE);regex.setVisibility(finding?View.VISIBLE:View.GONE);});
        AlertDialog dialog=new AlertDialog.Builder(a).setTitle("Bulk rename • "+inputs.size()+" files").setView(body).setNegativeButton("Cancel",null).setPositiveButton("Preview",null).create();
        dialog.setOnShowListener(v->dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(w->{
            boolean isReplace=modes.getCheckedRadioButtonId()==replace.getId();BulkRenamePlanner.Mode mode=isReplace?(regex.isChecked()?BulkRenamePlanner.Mode.REGEX:BulkRenamePlanner.Mode.LITERAL):(side.getSelectedItemPosition()==0?BulkRenamePlanner.Mode.PREFIX:BulkRenamePlanner.Mode.SUFFIX);
            String one=first.getText().toString(),two=second.getText().toString();if(one.isEmpty()){first.setError("Enter text or a find pattern");return;}
            dialog.dismiss();preview(mode,one,two);
        }));dialog.show();
    }
    Record record(Uri u)throws IOException {
        if(!MediaStore.AUTHORITY.equals(u.getAuthority()))throw new IOException("Not an indexed MediaStore file; use its library entry");
        boolean scoped=Build.VERSION.SDK_INT>=29;
        String[] projection=scoped?new String[]{"_id","_display_name","volume_name","relative_path"}:new String[]{"_id","_display_name","_data"};
        try(Cursor c=a.getContentResolver().query(u,projection,null,null,null)){
            if(c==null||!c.moveToFirst())throw new IOException("File no longer accessible");
            String id=Long.toString(c.getLong(0)),name=c.getString(1),volume=scoped?c.getString(2):"external";
            if(volume==null&&scoped)volume=MediaStore.getVolumeName(u);
            String parent;if(scoped)parent=c.isNull(3)?"":c.getString(3);else{String path=c.getString(2);if(path==null)throw new IOException("Folder unavailable");parent=new File(path).getParent();}
            if(name==null||name.isEmpty()||parent==null||volume==null)throw new IOException("Cannot identify file name or directory");
            return new Record(u,volume,parent,volume+"|"+id,name,scoped);
        }catch(RuntimeException ex){throw new IOException("File access unavailable: "+ex.getMessage(),ex);}
    }
    List<BulkRenamePlanner.Entry> occupants(Record r)throws IOException{
        ArrayList<BulkRenamePlanner.Entry> items=new ArrayList<>();Uri collection=MediaStore.Files.getContentUri(r.volume);
        String field=r.scoped?"relative_path":"_data";
        String selection=r.scoped?(r.parent.isEmpty()?"("+field+" IS NULL OR "+field+" = '')":field+" = ?"):field+" LIKE ?";
        String[] args=r.scoped&&r.parent.isEmpty()?null:new String[]{r.scoped?r.parent:r.parent+"/%"};
        try(Cursor c=a.getContentResolver().query(collection,new String[]{"_id","_display_name",field},selection,args,null)){
            if(c==null)throw new IOException("Cannot check sibling names");
            boolean selectedSeen=false;
            while(c.moveToNext()){
                String id=r.volume+"|"+c.getLong(0),name=c.getString(1),path=c.getString(2);
                if(!r.scoped){if(path==null||!r.parent.equals(new File(path).getParent()))continue;}
                if(name==null)continue;if(id.equals(r.id))selectedSeen=true;items.add(new BulkRenamePlanner.Entry(id,r.folder(),name,null));
            }
            if(!selectedSeen)throw new IOException("Provider cannot safely inspect the file's folder");
        }catch(RuntimeException e){throw new IOException("Could not check folder collisions: "+e.getMessage(),e);}
        return items;
    }
    void preview(BulkRenamePlanner.Mode mode,String first,String second){
        a.setBusy(true,"Checking names and collisions…");
        new Thread(()->{
            ArrayList<BulkRenamePlanner.Entry> entries=new ArrayList<>(),occupied=new ArrayList<>();HashMap<String,Record> records=new HashMap<>();HashSet<String> checkedFolders=new HashSet<>();HashMap<String,String> inaccessible=new HashMap<>();
            int previewStep=0;for(Uri u:inputs){
                a.workProgress("Checking "+(++previewStep)+" / "+inputs.size()+"…");try{
                    Record r=record(u);records.put(r.id,r);
                    if(!checkedFolders.contains(r.folder())){
                        checkedFolders.add(r.folder());try{occupied.addAll(occupants(r));}catch(Exception e){inaccessible.put(r.folder(),e.getMessage());}
                    }
                    String error=inaccessible.get(r.folder());entries.add(error==null?r.entry():new BulkRenamePlanner.Entry(r.id,r.folder(),r.name,error));
                }catch(Exception e){entries.add(new BulkRenamePlanner.Entry(u.toString(),null,"Unavailable file",e.getMessage()));}
            }
            try{List<BulkRenamePlanner.Row> rows=BulkRenamePlanner.plan(entries,occupied,mode,first,second);a.runOnUiThread(()->{a.setBusy(false,"");showPreview(rows,records);});}
            catch(Exception e){a.runOnUiThread(()->{a.setBusy(false,"");a.showReport("Bulk rename preview",Collections.singletonList(e.getMessage()==null?"Invalid rename rule":e.getMessage()));});}
        },"bulk-rename-preview").start();
    }
    void showPreview(List<BulkRenamePlanner.Row> rows,Map<String,Record> records){
        if(a.isFinishing()||a.isDestroyed())return;
        ArrayList<BulkRenamePlanner.Row> ready=new ArrayList<>();ArrayList<Uri> uris=new ArrayList<>();LinearLayout list=a.column();a.pad(list,12,8,12,8);
        for(BulkRenamePlanner.Row r:rows){
            String location=records.containsKey(r.entry.id)?records.get(r.entry.id).parent:"";
            TextView line=a.text(r.label()+(location.isEmpty()?"":"\n"+location),14,r.problem!=null?MainActivity.DANGER:MainActivity.INK,false);a.pad(line,3,5,3,5);list.addView(line);
            if(r.ready()){ready.add(r);uris.add(records.get(r.entry.id).uri);}
        }
        ScrollView sc=new ScrollView(a);sc.addView(list);
        AlertDialog.Builder builder=new AlertDialog.Builder(a).setTitle("Preview • "+ready.size()+" ready / "+rows.size()).setView(sc).setNegativeButton("Cancel",null);
        if(!ready.isEmpty())builder.setPositiveButton("Rename "+ready.size(),(d,w)->a.requestWrite(uris,()->apply(ready,records,rows)));
        else builder.setPositiveButton("Change rule",(d,w)->open());
        builder.show();
    }
    boolean occupiedByOther(Record r,String name)throws IOException{
        String key=BulkRenamePlanner.key(r.folder(),name);
        for(BulkRenamePlanner.Entry e:occupants(r))if(!e.id.equals(r.id)&&BulkRenamePlanner.key(e.folder,e.name).equals(key))return true;
        return false;
    }
    void apply(List<BulkRenamePlanner.Row> rows,Map<String,Record> records,List<BulkRenamePlanner.Row> all){
        a.setBusy(true,"Renaming local files…");
        new Thread(()->{ArrayList<String> report=new ArrayList<>();ArrayList<Uri> changed=new ArrayList<>();
            int renameStep=0;for(BulkRenamePlanner.Row row:rows){
                a.workProgress("Renaming "+(++renameStep)+" / "+rows.size()+"…");Record prior=records.get(row.entry.id);String actual=null;boolean write=false;
                try{
                    Record current=record(prior.uri);if(!prior.name.equals(current.name)||!prior.folder().equals(current.folder())||!prior.id.equals(current.id))throw new IOException("File changed since preview");
                    if(occupiedByOther(current,row.newName))throw new IOException("Target name now exists");
                    byte[] hash=new TagTransactions(a).hashUri(current.uri);
                    ContentValues values=new ContentValues();values.put(MediaStore.MediaColumns.DISPLAY_NAME,row.newName);
                    if(a.getContentResolver().update(current.uri,values,null,null)<=0)throw new IOException("Android provider declined rename");
                    write=true;Record after=record(current.uri);actual=after.name;
                    if(!after.folder().equals(prior.folder()))throw new IOException("Provider moved file unexpectedly");
                    if(!Arrays.equals(hash,new TagTransactions(a).hashUri(current.uri)))throw new IOException("File bytes changed externally or cannot be verified");
                    if(!row.newName.equals(actual)){
                        // Provider may auto-suffix a collision. Restore only if
                        // old name is now free; otherwise preserve the actual file.
                        if(!occupiedByOther(after,prior.name)){ContentValues restore=new ContentValues();restore.put(MediaStore.MediaColumns.DISPLAY_NAME,prior.name);a.getContentResolver().update(prior.uri,restore,null,null);actual=record(prior.uri).name;}
                        throw new IOException("Provider chose a different filename");
                    }
                    changed.add(current.uri);report.add(prior.name+" → "+actual+" (file bytes verified)");
                }catch(Exception e){
                    if(write&&!changed.contains(prior.uri))changed.add(prior.uri);
                    report.add(prior.name+" — "+(write?"Rename needs review; actual name "+(actual==null?"unavailable":actual):"Not renamed")+": "+e.getMessage());
                }
            }
            for(BulkRenamePlanner.Row row:all)if(!row.ready())report.add(row.entry.name+" — skipped: "+(row.problem==null?"unchanged":row.problem));
            a.runOnUiThread(()->a.finishBulkRename(changed,report));
        },"bulk-rename-save").start();
    }
}
