package kr.jjinta.game;

import com.android.billingclient.api.*;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.*;
import static com.android.billingclient.api.BillingClient.BillingResponseCode.*;

@CapacitorPlugin(name = "OutfitStore")
public class OutfitStore extends Plugin {
    private static final List<String> IDS = Arrays.asList(
        "outfit_baseball", "outfit_council", "outfit_gold",
        "outfit_national", "outfit_patrol", "outfit_starlight", "outfit_moon", "outfit_blaze",
        "outfit_neon", "outfit_frost", "outfit_dragon", "outfit_aurora");
    private BillingClient client;
    private PluginCall checkout;
    private String selected;
    private final List<Runnable> waiting = new ArrayList<>();

    @Override public void load() {
        client = BillingClient.newBuilder(getContext())
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection()
            .setListener(this::onPurchases).build();
    }

    private void connect(PluginCall call, Runnable action) {
        getActivity().runOnUiThread(() -> {
            if (client.isReady()) { action.run(); return; }
            waiting.add(() -> {
                if (client.isReady()) action.run();
                else call.reject("STORE_OFFLINE");
            });
            if (waiting.size() > 1) return;
            client.startConnection(new BillingClientStateListener() {
                public void onBillingServiceDisconnected() {}
                public void onBillingSetupFinished(BillingResult result) {
                    List<Runnable> tasks = new ArrayList<>(waiting);
                    waiting.clear();
                    for (Runnable task : tasks) task.run();
                }
            });
        });
    }

    private void products(List<String> ids, ProductDetailsResponseListener callback) {
        List<QueryProductDetailsParams.Product> list = new ArrayList<>();
        for (String id : ids) list.add(QueryProductDetailsParams.Product.newBuilder()
            .setProductId(id).setProductType(BillingClient.ProductType.INAPP).build());
        client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(list).build(), callback);
    }

    @PluginMethod public void catalog(PluginCall call) {
        connect(call, () -> products(IDS, (result, items) -> {
            JSObject prices = new JSObject();
            for (ProductDetails p : items.getProductDetailsList()) {
                ProductDetails.OneTimePurchaseOfferDetails offer = p.getOneTimePurchaseOfferDetails();
                if (offer != null) prices.put(p.getProductId(), offer.getFormattedPrice());
            }
            call.resolve(prices);
        }));
    }

    @PluginMethod public void purchase(PluginCall call) {
        String id = call.getString("id");
        if (!IDS.contains(id)) { call.reject("INVALID"); return; }
        connect(call, () -> {
            if (checkout != null) { call.reject("BUSY"); return; }
            checkout = call;
            selected = id;
            products(Collections.singletonList(id), (result, items) -> getActivity().runOnUiThread(() -> {
                if (checkout != call) return;
                for (ProductDetails p : items.getProductDetailsList()) {
                    ProductDetails.OneTimePurchaseOfferDetails offer = p.getOneTimePurchaseOfferDetails();
                    if (!id.equals(p.getProductId()) || offer == null) continue;
                    BillingFlowParams.ProductDetailsParams.Builder item =
                        BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(p);
                    if (offer.getOfferToken() != null && !offer.getOfferToken().isEmpty())
                        item.setOfferToken(offer.getOfferToken());
                    BillingFlowParams flow = BillingFlowParams.newBuilder()
                        .setProductDetailsParamsList(Collections.singletonList(item.build())).build();
                    BillingResult launch = client.launchBillingFlow(getActivity(), flow);
                    if (launch.getResponseCode() != OK) onPurchases(launch, null);
                    return;
                }
                checkout = null;
                call.reject("UNAVAILABLE");
            }));
        });
    }

    private void onPurchases(BillingResult result, List<Purchase> purchases) {
        PluginCall call = checkout;
        if (call == null) return;
        checkout = null;
        int code = result.getResponseCode();
        if (code == USER_CANCELED) { call.reject("CANCELLED"); return; }
        if (code == OK && purchases != null) {
            for (Purchase purchase : purchases) {
                if (!purchase.getProducts().contains(selected)) continue;
                if (purchase.getPurchaseState() == Purchase.PurchaseState.PENDING) {
                    call.reject("PENDING"); return;
                }
            }
        }
        if (code == OK || code == ITEM_ALREADY_OWNED) restore(call);
        else call.reject("FAILED");
    }

    @PluginMethod public void restore(PluginCall call) {
        connect(call, () -> client.queryPurchasesAsync(QueryPurchasesParams.newBuilder()
            .setProductType(BillingClient.ProductType.INAPP).build(), (result, purchases) -> {
            if (result.getResponseCode() != OK) { call.reject("OFFLINE"); return; }
            JSObject owned = new JSObject();
            for (Purchase p : purchases) {
                if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED ||
                        !getContext().getPackageName().equals(p.getPackageName())) continue;
                for (String id : p.getProducts()) {
                    if (!IDS.contains(id)) continue;
                    owned.put(id, true);
                    if (!p.isAcknowledged()) client.acknowledgePurchase(
                        AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(),
                        ack -> { if (ack.getResponseCode() != OK) android.util.Log.w("OutfitStore", "Retry on next restore"); });
                }
            }
            call.resolve(owned);
        }));
    }

    @Override protected void handleOnDestroy() {
        if (client != null) client.endConnection();
        waiting.clear();
        checkout = null;
    }
}
