import { useVideoPlayer, VideoView } from "expo-video";
import React from "react";

type Props = {
    uri: string;
    contentFit: "cover" | "contain";
    controls?: boolean;
};

//plays a snappy's video on repeat
export default function SnappyVideo({ uri, contentFit, controls = false }: Props) {
    const player = useVideoPlayer(uri, player => {
        player.loop = true;
        player.play();
    });

    return (
        <VideoView
            player={player}
            style={{ width: '100%', height: 350, borderRadius: 10, marginBottom: 24 }}
            contentFit={contentFit}
            nativeControls={controls}
        />
    );
}
