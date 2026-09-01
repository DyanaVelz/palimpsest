#version 300 es
precision mediump float;



in vec2 v_texCoord;

uniform sampler2D u_source;
uniform float u_intensity;
uniform float u_angle;
uniform vec3 u_colourA;
uniform vec3 u_colourB;

out vec4 fragColour;

void main() {
    vec2 offset = vec2(cos(u_angle), sin(u_angle)) * u_intensity;

    vec4 base    = texture(u_source, v_texCoord);
    vec4 sampleA = texture(u_source, v_texCoord + offset);
    vec4 sampleB = texture(u_source, v_texCoord - offset);


    float lumaA = dot(sampleA.rgb, vec3(0.299, 0.587, 0.114));
    float lumaB = dot(sampleB.rgb, vec3(0.299, 0.587, 0.114));

    vec3 ghostA = u_colourA * lumaA;
    vec3 ghostB = u_colourB * lumaB;

    vec3 result = vec3(1.0) - (vec3(1.0) - base.rgb) * (vec3(1.0) - ghostA) * (vec3(1.0) - ghostB);

    fragColour = vec4(result, base.a);
}