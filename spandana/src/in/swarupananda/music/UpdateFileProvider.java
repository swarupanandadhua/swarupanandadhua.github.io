package in.swarupananda.music;
import android.content.*;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;

/** Only the single verified app-private update APK can be shared with the system installer. */
public final class UpdateFileProvider extends ContentProvider {
    static final String AUTHORITY=UpdateSpec.PACKAGE+".update";
    static final Uri URI=Uri.parse("content://"+AUTHORITY+"/apk");
    static File file(Context c){return new File(new File(c.getCacheDir(),"verified-update"),"Spandana.apk");}
    private File valid(Uri uri)throws FileNotFoundException{File f=file(getContext());if(!URI.equals(uri)||!f.isFile())throw new FileNotFoundException();return f;}
    @Override public boolean onCreate(){return true;}
    @Override public String getType(Uri u){return URI.equals(u)?"application/vnd.android.package-archive":null;}
    @Override public Cursor query(Uri u,String[] projection,String selection,String[] args,String sort){
        try{File f=valid(u);String[] cols=projection==null?new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE}:projection;MatrixCursor c=new MatrixCursor(cols);Object[] row=new Object[cols.length];for(int i=0;i<cols.length;i++){if(OpenableColumns.DISPLAY_NAME.equals(cols[i]))row[i]="Spandana.apk";else if(OpenableColumns.SIZE.equals(cols[i]))row[i]=f.length();}c.addRow(row);return c;}catch(FileNotFoundException e){return null;}
    }
    @Override public ParcelFileDescriptor openFile(Uri u,String mode)throws FileNotFoundException{if(!"r".equals(mode))throw new FileNotFoundException("Read only");return ParcelFileDescriptor.open(valid(u),ParcelFileDescriptor.MODE_READ_ONLY);}
    @Override public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
    @Override public int delete(Uri u,String s,String[] a){throw new UnsupportedOperationException();}
    @Override public int update(Uri u,ContentValues v,String s,String[] a){throw new UnsupportedOperationException();}
}
