const PREFIX = "bhram:";

export function cacheKey(name: string): string {
    if (name.startsWith(PREFIX)) {
        return name;
    }
    return PREFIX + name;
}
