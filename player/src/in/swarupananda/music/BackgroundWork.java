package in.swarupananda.music;
import android.app.AlertDialog;
import android.content.res.ColorStateList;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.widget.*;
/** One activity job; hiding its dialog never changes or cancels the worker. */
final class BackgroundWork {
    final MainActivity a;final MaterialIconButton action;final WorkStatus state=new WorkStatus();
    final Handler ui=new Handler(Looper.getMainLooper());private AlertDialog dialog;private TextView title,detail,count;private ProgressBar progress;private final Runnable delayed;
    BackgroundWork(MainActivity a,MaterialIconButton action){this.a=a;this.action=action;delayed=()->{if(state.active&&a.isUiResumed()&&!a.isInPictureInPictureMode())show();};action.setVisibility(View.GONE);action.setOnClickListener(v->show());}
    void begin(String message){state.begin(message);action.setVisibility(View.VISIBLE);paint();ui.removeCallbacks(delayed);if(message!=null&&!message.startsWith("Scanning")&&!message.startsWith("Waiting"))ui.postDelayed(delayed,350);}
    void update(String message){if(state.active){state.update(message);paint();}}
    void end(){ui.removeCallbacks(delayed);state.end();hide();action.setVisibility(View.GONE);}
    void hide(){ui.removeCallbacks(delayed);if(dialog!=null){AlertDialog old=dialog;dialog=null;old.dismiss();}title=detail=count=null;progress=null;}
    void dispose(){end();}
    void show(){
        if(!state.active||dialog!=null||a.isFinishing()||a.isDestroyed()||a.isInPictureInPictureMode())return;
        LinearLayout body=a.column();a.pad(body,22,6,22,16);title=a.text("",17,MainActivity.INK,true);body.addView(title);detail=a.text("",14,MainActivity.MUTED,false);a.pad(detail,0,8,0,4);body.addView(detail);
        progress=new ProgressBar(a,null,android.R.attr.progressBarStyleHorizontal);progress.setProgressTintList(ColorStateList.valueOf(MainActivity.ACCENT));progress.setIndeterminateTintList(ColorStateList.valueOf(MainActivity.ACCENT));body.addView(progress,new LinearLayout.LayoutParams(-1,a.dp(8)));
        count=a.text("",12,MainActivity.MUTED,false);a.pad(count,0,8,0,4);body.addView(count);
        TextView hint=a.text("Hide to return to the library. Work continues; tap the clock icon to reopen progress.",13,MainActivity.MUTED,false);a.pad(hint,0,7,0,0);body.addView(hint);
        AlertDialog d=new AlertDialog.Builder(a).setTitle("Background work").setView(body).setPositiveButton("Hide",null).create();dialog=d;d.setOnDismissListener(v->{if(dialog==d){dialog=null;title=detail=count=null;progress=null;}});paint();d.show();
    }
    void paint(){String label=state.total>0?"Background work, "+state.label():"Background work in progress";action.setContentDescription(label);action.setTooltipText(label);action.badge(state.total>0?String.valueOf(state.current):"");
        if(dialog!=null&&progress!=null){title.setText(state.title);detail.setText(state.detail.equals(state.title)?"Please wait.":state.detail);count.setText(state.label());progress.setIndeterminate(state.total==0);if(state.total>0){progress.setMax(state.total);progress.setProgress(state.completed());}}
    }
}
