package kr.jjinta.game;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(android.os.Bundle state) {
        registerPlugin(OutfitStore.class);
        super.onCreate(state);
    }
}
