float bhramSdSphere(vec3 point, float radius) {
    return length(point) - radius;
}

float bhramSdBox(vec3 point, vec3 bounds) {
    vec3 q = abs(point) - bounds;
    return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}
