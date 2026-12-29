import { supabase } from "@/lib/supabase-client";
import { decode } from "base64-arraybuffer";
import * as FileSystem from "expo-file-system/legacy";

//upload a file from the phone to the media bucket and return its public link
export const uploadMedia = async (uri: string, path: string, contentType: string) => {
    const base64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
    const { data, error } = await supabase.storage.from('media').upload(path, decode(base64), {
        contentType,
        upsert: true,
    });
    if (error) throw error;
    return supabase.storage.from('media').getPublicUrl(data.path).data.publicUrl;
};
