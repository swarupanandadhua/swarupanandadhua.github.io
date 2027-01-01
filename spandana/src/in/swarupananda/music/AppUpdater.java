package in.swarupananda.music;
import android.app.*;
import android.content.*;
import android.content.pm.*;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.widget.Toast;
import org.json.JSONObject;
import java.io.*;
import java.net.URL;
import java.security.MessageDigest;
import java.util.concurrent.*;
import javax.net.ssl.HttpsURLConnection;

/** Explicit manual check only: never contacts network while browsing local media. */
final class AppUpdater {
    private final MainActivity a;
    private final ExecutorService executor=Executors.newSingleThreadExecutor();
    private volatile boolean cancelled,closed;
    private volatile HttpsURLConnection active;
    private ProgressDialog progress;
    private UpdateSpec ready;
    private boolean running;
    AppUpdater(MainActivity activity){a=activity;}
    private boolean alive(){return !closed&&!a.isFinishing()&&!a.isDestroyed();}
    void close(){closed=true;cancel();executor.shutdownNow();if(progress!=null)progress.dismiss();}
    private void cancel(){cancelled=true;HttpsURLConnection c=active;if(c!=null)c.disconnect();}
    private void checkCancelled()throws IOException{if(cancelled||closed||Thread.currentThread().isInterrupted())throw new IOException("Cancelled");}
    private HttpsURLConnection connect(String expected)throws Exception{
        checkCancelled();
        if(!UpdateSpec.MANIFEST.equals(expected)&&!UpdateSpec.APK.equals(expected))throw new IOException("Unexpected update URL");
        HttpsURLConnection c=(HttpsURLConnection)new URL(expected).openConnection();active=c;c.setInstanceFollowRedirects(false);c.setConnectTimeout(12000);c.setReadTimeout(15000);c.setUseCaches(false);c.setRequestProperty("Accept-Encoding","identity");
        try{int status=c.getResponseCode();if(status!=200)throw new IOException("Update server unavailable ("+status+")");return c;}
        catch(Exception e){c.disconnect();active=null;throw e;}
    }
    private long version(PackageInfo p){return Build.VERSION.SDK_INT>=28?p.getLongVersionCode():p.versionCode;}
    private int flags(){return Build.VERSION.SDK_INT>=28?PackageManager.GET_SIGNING_CERTIFICATES:PackageManager.GET_SIGNATURES;}
    private boolean trusted(PackageInfo p)throws Exception{
        if(p==null||!UpdateSpec.PACKAGE.equals(p.packageName))return false;
        Signature[] signatures=Build.VERSION.SDK_INT>=28?(p.signingInfo==null?null:p.signingInfo.getApkContentsSigners()):p.signatures;
        return signatures!=null&&signatures.length==1&&UpdateSpec.CERT.equals(UpdateSpec.hex(MessageDigest.getInstance("SHA-256").digest(signatures[0].toByteArray())));
    }
    private PackageInfo installed()throws Exception{PackageInfo p=a.getPackageManager().getPackageInfo(a.getPackageName(),flags());if(!trusted(p))throw new IOException("Installed app signing identity does not match");return p;}
    private void verify(UpdateSpec s,File f)throws Exception{
        if(!s.matches(f))throw new IOException("Update size or SHA-256 mismatch");
        PackageInfo p=a.getPackageManager().getPackageArchiveInfo(f.getAbsolutePath(),flags());
        if(!trusted(p)||version(p)!=s.code||!s.name.equals(p.versionName)||s.code<=version(installed()))throw new IOException("Update package, signing certificate or version mismatch");
    }
    private void begin(String title,boolean determinate){
        running=true;cancelled=false;progress=new ProgressDialog(a);progress.setTitle(title);progress.setMessage(determinate?"Downloading verified update…":"Checking the official repository…");
        progress.setProgressStyle(determinate?ProgressDialog.STYLE_HORIZONTAL:ProgressDialog.STYLE_SPINNER);progress.setMax(100);progress.setCancelable(false);progress.setButton(DialogInterface.BUTTON_NEGATIVE,"Cancel",(DialogInterface d,int which)->cancel());progress.show();
    }
    private void done(Runnable action){a.runOnUiThread(()->{running=false;if(progress!=null){progress.dismiss();progress=null;}if(alive()&&!cancelled)action.run();});}
    private void failure(Exception e){done(()->message("Update unavailable","No changes were made. "+(e instanceof IOException?e.getMessage():"The update could not be verified.")));}
    private void message(String title,String msg){new AlertDialog.Builder(a).setTitle(title).setMessage(msg).setPositiveButton("Close",null).show();}
    private UpdateSpec manifest()throws Exception{
        HttpsURLConnection c=null;
        try{c=connect(UpdateSpec.MANIFEST);ByteArrayOutputStream data=new ByteArrayOutputStream();try(InputStream in=c.getInputStream()){byte[] b=new byte[2048];int n;while((n=in.read(b))!=-1){checkCancelled();if(data.size()+n>8192)throw new IOException("Update manifest too large");data.write(b,0,n);}}
            JSONObject j=new JSONObject(data.toString("UTF-8"));
            for(String field:new String[]{"schema","versionCode","sizeBytes"}){Object value=j.get(field);if(!(value instanceof Integer)&&!(value instanceof Long))throw new IOException("Invalid update manifest types");}
            for(String field:new String[]{"packageName","versionName","sha256","certificateSha256"})if(!(j.get(field) instanceof String))throw new IOException("Invalid update manifest types");
            if(j.getLong("schema")!=1)throw new IOException("Invalid update schema");
            return new UpdateSpec(j.getInt("schema"),j.getString("packageName"),j.getLong("versionCode"),j.getString("versionName"),j.getLong("sizeBytes"),j.getString("sha256"),j.getString("certificateSha256"));
        }finally{if(c!=null)c.disconnect();active=null;}
    }
    void check(){
        if(!alive()||running)return;
        if(ready!=null&&UpdateFileProvider.file(a).isFile()){offerInstall(ready);return;}
        begin("Check for updates",false);
        executor.execute(()->{try{long current=version(installed());UpdateSpec s=manifest();checkCancelled();done(()->{if(s.code<=current){message("Spandana is up to date","Installed version is current.");return;}new AlertDialog.Builder(a).setTitle("Spandana "+s.name+" available").setMessage(String.format(java.util.Locale.ROOT,"Download %.1f MB from the official repository? Your music library and settings are retained.",s.bytes/1000000.0)).setPositiveButton("Download",(d,w)->download(s)).setNegativeButton("Cancel",null).show();});}catch(Exception e){failure(e);}});
    }
    private void download(UpdateSpec s){
        if(running||!alive())return;begin("Download Spandana "+s.name,true);
        executor.execute(()->{File f=UpdateFileProvider.file(a),temp=null;HttpsURLConnection c=null;
            try{File parent=f.getParentFile();if(!parent.isDirectory()&&!parent.mkdirs())throw new IOException("Update cache unavailable");
                if(f.isFile()&&s.matches(f)){verify(s,f);checkCancelled();done(()->{ready=s;offerInstall(s);});return;}
                temp=File.createTempFile("downloading-",".apk",parent);c=connect(UpdateSpec.APK);long size=c.getContentLengthLong();if(size>=0&&size!=s.bytes)throw new IOException("Unexpected update length");
                long total=0;int last=-1;try(InputStream in=c.getInputStream();FileOutputStream out=new FileOutputStream(temp)){byte[] buf=new byte[32768];int n;while((n=in.read(buf))!=-1){checkCancelled();total+=n;if(total>s.bytes)throw new IOException("Update exceeds expected size");out.write(buf,0,n);int pct=(int)(total*100/s.bytes);if(pct!=last){last=pct;a.runOnUiThread(()->{if(progress!=null)progress.setProgress(pct);});}}out.getFD().sync();}
                checkCancelled();if(total!=s.bytes)throw new IOException("Incomplete update");verify(s,temp);checkCancelled();
                // Only publish a verified file; the provider cannot open the partial download.
                if(f.exists()&&!f.delete())throw new IOException("Cannot replace stale update");
                if(!temp.renameTo(f))throw new IOException("Cannot prepare verified update");
                done(()->{ready=s;offerInstall(s);});
            }catch(Exception e){failure(e);}finally{if(c!=null)c.disconnect();active=null;if(temp!=null)temp.delete();}
        });
    }
    private void offerInstall(UpdateSpec s){
        if(!alive())return;
        new AlertDialog.Builder(a).setTitle("Install Spandana "+s.name+"?").setMessage("The download will be verified again. Android will ask you to confirm the update.").setPositiveButton("Install",(d,w)->install(s)).setNegativeButton("Later",null).show();
    }
    private void install(UpdateSpec s){
        if(running||!alive())return;
        if(!a.getPackageManager().canRequestPackageInstalls()){
            new AlertDialog.Builder(a).setTitle("Allow app updates").setMessage("Android requires permission to install updates from Spandana. Enable Allow from this source, return, then tap Check for updates and Install again.").setPositiveButton("Open settings",(d,w)->{try{a.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+a.getPackageName())));}catch(Exception e){message("Settings unavailable","Use Android's Install unknown apps settings.");}}).setNegativeButton("Cancel",null).show();return;
        }
        begin("Verify update",false);
        executor.execute(()->{try{verify(s,UpdateFileProvider.file(a));checkCancelled();done(()->{try{
            Intent intent=new Intent(Intent.ACTION_VIEW);intent.setDataAndType(UpdateFileProvider.URI,"application/vnd.android.package-archive");intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);a.startActivity(intent);
        }catch(Exception e){message("Installer unavailable","No update installed. Android could not open the package installer.");}});}catch(Exception e){ready=null;failure(e);}});
    }
}
