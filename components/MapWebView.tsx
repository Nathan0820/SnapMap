import { createMapHtml, MAP_BASE_URL, MapData, updateMapScript } from "@/lib/mapHtml";
import React, { useEffect, useRef, useState } from "react";
import { Linking, Text, View } from "react-native";
import { WebView, WebViewMessageEvent } from "react-native-webview";

type Props = {
    data: MapData;
    interactive?: boolean;
    onOpenPin?: (id: string) => void;
};

export default function MapWebView({ data, interactive = true, onOpenPin }: Props) {
    const webView = useRef<WebView>(null);
    const [ready, setReady] = useState(false);
    const [failed, setFailed] = useState(false);
    //build the page once: later changes are sent to it, so the map never reloads
    const [html] = useState(() => createMapHtml(data, interactive));

    useEffect(() => {
        if (ready) webView.current?.injectJavaScript(updateMapScript(data));
    }, [ready, data]);

    const handleMessage = (event: WebViewMessageEvent) => {
        const message = JSON.parse(event.nativeEvent.data);
        if (message.type === "ready") setReady(true);
        if (message.type === "error") setFailed(true);
        if (message.type === "open") onOpenPin?.(message.id);
    };

    if (failed) {
        return (
            <View className="flex-1 items-center justify-center bg-gray-100 p-4">
                <Text className="text-gray-500 text-center">Map could not load. Check your internet connection.</Text>
            </View>
        );
    }

    return (
        <WebView
            ref={webView}
            source={{ html, baseUrl: MAP_BASE_URL }}
            originWhitelist={["*"]}
            onMessage={handleMessage}
            onError={() => setFailed(true)}
            scrollEnabled={false}
            setSupportMultipleWindows={false}
            //open links such as the map credits in the browser, not inside the map
            onShouldStartLoadWithRequest={({ url }) => {
                if (url.startsWith(MAP_BASE_URL) || !url.startsWith("http")) return true;
                Linking.openURL(url);
                return false;
            }}
        />
    );
}
