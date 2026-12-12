varying vec3 vDiskPosition;
void main() {
  vDiskPosition = position;
  vec4 world = modelMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
