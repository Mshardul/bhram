float bhramRaymarch(vec3 origin, vec3 direction, float far) {
    float traveled = 0.0;
    for (int i = 0; i < 16; i++) {
        float dist = bhramSdSphere(origin + direction * traveled, 0.5);
        if (dist < 0.001) {
            return traveled;
        }
        traveled += dist;
        if (traveled > far) {
            break;
        }
    }
    return -1.0;
}
