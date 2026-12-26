//
//  Created by ktiays on 2026/11/23.
//  Copyright (c) 2026 ktiays. All rights reserved.
//

// Shared math, continuous-corner geometry, and coordinate helpers
// prepended to every WebGL 2 shader program.

const float kInverseSqrt2 = 0.70710678;

const float kContinuousCornerExpansion = 1.516390;
const float kContinuousCornerInset = kContinuousCornerExpansion - 1.0;
const float kContinuousCornerInverseExpansion = 1.0 / kContinuousCornerExpansion;
const float kContinuousCornerCircularOffset = 1.0 - kContinuousCornerInverseExpansion;
const float kContinuousCornerBlendScale = 1.0 / kContinuousCornerInset;

float saturate(float v) {
    return clamp(v, 0.0, 1.0);
}

vec2 saturate(vec2 v) {
    return clamp(v, vec2(0.0), vec2(1.0));
}

vec3 saturate(vec3 v) {
    return clamp(v, vec3(0.0), vec3(1.0));
}

vec4 saturate(vec4 v) {
    return clamp(v, vec4(0.0), vec4(1.0));
}

float fma(float a, float b, float c) {
    return a * b + c;
}

vec2 fma(vec2 a, vec2 b, vec2 c) {
    return a * b + c;
}

vec3 fma(vec3 a, vec3 b, vec3 c) {
    return a * b + c;
}

vec4 fma(vec4 a, vec4 b, vec4 c) {
    return a * b + c;
}

bool finiteValue(float value) {
    return (floatBitsToUint(value) & 0x7f800000u) != 0x7f800000u;
}

bool finite2(vec2 value) {
    return finiteValue(value.x) && finiteValue(value.y);
}

float continuousCornerQuartic(float t) {
    return (((-0.5398552 * t + 1.8142069) * t - 1.9336953) * t + 0.3369532) * t + 0.4460091;
}

float continuousCornerCircularRadius(vec2 u) {
    vec2 circular = max(kContinuousCornerExpansion * u - kContinuousCornerInset, vec2(0.0));
    return kContinuousCornerInverseExpansion * length(circular) + kContinuousCornerCircularOffset;
}

float continuousCornerCircularSignedOffset(vec2 u) {
    vec2 circular = max(kContinuousCornerExpansion * u - kContinuousCornerInset, vec2(0.0));
    return kContinuousCornerInverseExpansion * (length(circular) - 1.0);
}

// Rational approximation to erfc(x) (Abramowitz & Stegun 7.1.26).
float complementaryErrorApprox(float x) {
    float ax = abs(x);
    float t = 1.0 / (1.0 + 0.3275911 * ax);
    float poly =
        ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
    float tail = poly * exp(-ax * ax);
    return x >= 0.0 ? tail : 2.0 - tail;
}

// Normalized Gaussian CDF falloff over z in [-2, 2]: 1 at z <= -2, 0.5 at z = 0, and 0 at z >= 2.
float gaussianShadowFalloff(float z) {
    float clamped = clamp(z, -2.0, 2.0);
    float erfMag = 1.0 - complementaryErrorApprox(abs(clamped));
    float signedErf = clamped >= 0.0 ? erfMag : -erfMag;
    return saturate(0.5 - 0.5023498 * signedErf);
}

// Clip-space position adjusted to top-left offscreen texture orientation.
vec4 iprPosition(vec4 position) {
    return vec4(position.x, -position.y, position.z, position.w);
}

// Four-vertex triangle strip over the unit square.
vec2 stripCorner(int index) {
    return vec2(float(index & 1), float((index >> 1) & 1));
}
//
//  Created by ktiays on 2026/11/23.
//  Copyright (c) 2026 ktiays. All rights reserved.
//

// ShaderTypes.h `clampUVToSampleRect` (Sampling.wgsl): linear filtering never reads outside the
// initialized texels.
#ifdef IPR_FRAGMENT

vec2 clampUVToSampleRect(vec2 uv, vec4 sampleRect, vec2 textureSize) {
    vec2 halfTexel = 0.5 / textureSize;
    vec2 lo = sampleRect.xy + halfTexel;
    vec2 hi = sampleRect.zw - halfTexel;
    return clamp(uv, min(lo, hi), max(lo, hi));
}

#endif
//
//  Created by ktiays on 2026/11/23.
//  Copyright (c) 2026 ktiays. All rights reserved.
//

// Distance field elements and smooth boolean operations.

struct SDFFieldInput {
    vec4 atlasRectPx;
    vec4 sampleRectPx;
    vec2 frameMin;
    vec2 frameMax;
    vec4 elementMatrix;
    vec2 elementOffset;
    vec2 halfSize;
    vec4 radii;
    vec4 gradientMatrix;
    vec2 blend;
    float ovalization;
    int perCorner;
    int inlined;
    int present;
    ivec2 padding;
};

#ifdef IPR_FRAGMENT

vec3 sdfCorner(vec2 p, vec2 halfSize, float radius, vec2 blend) {
    float absRadius = abs(radius);
    float extent = absRadius * kContinuousCornerExpansion;
    float inset = mix(extent, absRadius, max(blend.x, blend.y));
    vec2 q = p - halfSize + inset;
    vec2 u = abs(max(vec2(0.0), (p - halfSize + extent) / extent));
    float magnitude = length(u);
    float hi = max(u.x, u.y);
    float lo = min(u.x, u.y);
    float t = (hi > 0.0) ? saturate(lo / hi) : 0.0;
    float continuous = magnitude + 1.0 - 1.0 / (1.0 - t * t * saturate(magnitude) * continuousCornerQuartic(t));
    float circular = continuousCornerCircularRadius(u);
    float alongX = mix(continuous, circular, blend.x);
    float alongY = mix(continuous, circular, blend.y);
    float axisSign = (u.y > u.x) ? 1.0 : -1.0;
    float contourOffset = mix(alongX, alongY, saturate(0.5 - axisSign + axisSign * t)) - 1.0;

    vec2 outside = max(vec2(0.0), q);
    float squared = dot(outside, outside);
    vec2 gradient = (q.x > q.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    if (squared > 0.0) {
        vec2 normal = outside / sqrt(squared);
        if (normal.x + normal.y > 0.0) {
            gradient = normal;
        }
    }
    float distance = min(max(q.x, q.y), 0.0) + extent * contourOffset;
    return vec3(distance, gradient);
}

vec3 sdfBox(vec2 p, vec2 halfSize) {
    vec2 q = abs(p) - halfSize;
    vec2 signs = vec2((p.x >= 0.0) ? 1.0 : -1.0, (p.y >= 0.0) ? 1.0 : -1.0);
    vec2 axis = (q.x > q.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    return vec3(max(q.x, q.y), axis * signs);
}

vec3 sdfPerCornerShape(vec2 p, vec2 halfSize, vec4 radii) {
    vec4 means = (vec4(radii.x, radii.y, radii.w, radii.x) + vec4(radii.y, radii.w, radii.z, radii.z)) * 0.5;
    vec4 sides = mix(
        vec4(1.0),
        saturate((kContinuousCornerExpansion + vec4(halfSize, halfSize) / means) * kContinuousCornerBlendScale),
        lessThan(means, vec4(0.0))
    );
    vec2 quadrantSigns[4] = vec2[4](
        vec2(1.0, 1.0),
        vec2(-1.0, 1.0),
        vec2(1.0, -1.0),
        vec2(-1.0, -1.0)
    );
    vec2 cornerBlends[4] = vec2[4](
        vec2(sides.x, sides.w),
        vec2(sides.x, sides.y),
        vec2(sides.z, sides.w),
        vec2(sides.z, sides.y)
    );
    vec3 best = sdfCorner(p, halfSize, radii.x, cornerBlends[0]);
    for (int index = 1; index < 4; ++index) {
        vec2 signVec = quadrantSigns[index];
        vec3 candidate = sdfCorner(p * signVec, halfSize, radii[index], cornerBlends[index]);
        if (candidate.x > best.x) {
            best = vec3(candidate.x, candidate.yz * signVec);
        }
    }
    return best;
}

vec4 sdfElementTexel(
    vec2 p,
    vec2 halfSize,
    vec4 radii,
    vec2 blend,
    bool perCorner,
    float ovalization,
    vec4 gradientMatrix,
    bool box
) {
    vec3 shape;
    if (box) {
        shape = sdfBox(p, halfSize);
    } else if (!perCorner) {
        shape = sdfCorner(abs(p), halfSize, radii.x, blend);
        shape = vec3(shape.x, shape.yz * vec2((p.x >= 0.0) ? 1.0 : -1.0, (p.y >= 0.0) ? 1.0 : -1.0));
    } else {
        shape = sdfPerCornerShape(p, halfSize, radii);
    }
    vec2 ellipse = vec2(p.x, halfSize.x * p.y / max(halfSize.y, 1e-6));
    float ellipseSquared = dot(ellipse, ellipse);
    vec2 radial = (ellipseSquared > 0.0) ? (ellipse * inversesqrt(ellipseSquared)) : shape.yz;
    vec2 mixed = mix(shape.yz, radial, ovalization);
    float mixedSquared = dot(mixed, mixed);
    vec2 normalized = (mixedSquared > 0.0) ? (mixed * inversesqrt(mixedSquared)) : shape.yz;
    vec2 gradient = vec2(
        gradientMatrix.x * normalized.x + gradientMatrix.y * normalized.y,
        gradientMatrix.z * normalized.x + gradientMatrix.w * normalized.y
    );
    return vec4(shape.x, gradient, 1.0);
}

// C^2 cubic polynomial smooth-min modulated by chord-based normal opposition sin^2(theta / 2),
// calibrated with k = 1.5 * k_eff so the bridge depth at d_a == d_b equals k_eff / 4.
vec4 sdfUnion(vec4 source, vec4 destination, float smoothness) {
    if (destination.w < 0.5) {
        return vec4(source.xyz, 1.0);
    }
    vec2 normalDiff = source.yz - destination.yz;
    float opposition = min(1.0, 0.25 * dot(normalDiff, normalDiff));
    float k = 1.5 * smoothness * opposition;
    if (k <= 1e-5) {
        return (source.x <= destination.x) ? vec4(source.xyz, 1.0) : vec4(destination.xyz, 1.0);
    }
    float h = max(k - abs(source.x - destination.x), 0.0) / k;
    float distance = min(source.x, destination.x) - (1.0 / 6.0) * k * h * h * h;
    float halfH2 = 0.5 * h * h;
    float sourceWeight = (source.x <= destination.x) ? (1.0 - halfH2) : halfH2;
    return vec4(distance, mix(destination.yz, source.yz, sourceWeight), 1.0);
}

// C^2 cubic polynomial smooth-max for subtraction modulated by opposing normal alignment.
vec4 sdfSubtraction(vec4 source, vec4 destination, float smoothness) {
    if (destination.w < 0.5) {
        return vec4(0.0);
    }
    float cutDist = -source.x;
    vec2 cutGrad = -source.yz;
    vec2 normalSum = source.yz + destination.yz;
    float opposition = min(1.0, 0.25 * dot(normalSum, normalSum));
    float k = 1.5 * smoothness * opposition;
    if (k <= 1e-5) {
        return (destination.x >= cutDist) ? vec4(destination.xyz, 1.0) : vec4(cutDist, cutGrad, 1.0);
    }
    float h = max(k - abs(destination.x - cutDist), 0.0) / k;
    float distance = max(destination.x, cutDist) + (1.0 / 6.0) * k * h * h * h;
    float halfH2 = 0.5 * h * h;
    float destWeight = (destination.x >= cutDist) ? (1.0 - halfH2) : halfH2;
    return vec4(distance, mix(cutGrad, destination.yz, destWeight), 1.0);
}

vec4 sdfFieldTexel(SDFFieldInput field, sampler2D surface, vec2 pixel) {
    if (field.inlined != 0) {
        vec2 p = vec2(dot(field.elementMatrix.xz, pixel), dot(field.elementMatrix.yw, pixel)) + field.elementOffset;
        return sdfElementTexel(
            p,
            field.halfSize,
            field.radii,
            field.blend,
            field.perCorner != 0,
            field.ovalization,
            field.gradientMatrix,
            false
        );
    }
    vec2 position = mix(field.atlasRectPx.xy, field.atlasRectPx.zw, (pixel - field.frameMin) / (field.frameMax - field.frameMin));
    vec2 size = vec2(textureSize(surface, 0));
    vec2 clamped = clamp(position, field.sampleRectPx.xy + 0.5, field.sampleRectPx.zw - 0.5);
    return texture(surface, clamped / size);
}

#endif
//
//  Created by ktiays on 2026/11/23.
//  Copyright (c) 2026 ktiays. All rights reserved.
//

// Distance field surface effects assembled after Common.glsl and SDFElement.glsl.

struct SDFGlassDisplacementUniforms {
    SDFFieldInput field;
    vec4 parameters;
    vec2 rotation;
};

struct SDFKeyFillHighlightUniforms {
    SDFFieldInput field;
    vec4 first;
    vec4 second;
    vec2 firstDirection;
    vec2 secondDirection;
    vec4 firstColor;
    vec4 secondColor;
    float curvature;
    float effectOffset;
    int normalizesDistance;
};

struct SDFDiffuseKeyFillHighlightUniforms {
    SDFFieldInput field;
    vec4 key;
    vec4 fill;
    vec4 diffuseKey;
    vec4 diffuseFill;
    vec4 keyColor;
    vec4 fillColor;
    vec2 keyDirection;
    float curvature;
    float effectOffset;
    int normalizesDistance;
};

struct SDFVisualizationUniforms {
    SDFFieldInput field;
    float frequency;
    float effectOffset;
};

#ifdef IPR_FRAGMENT

struct NormalizedSDFField {
    vec2 gradient;
    float depth;
    float width;
    bool valid;
};

struct HighlightLightSpec {
    float height;
    float cosineSpread;
    float bias;
    vec2 direction;
    bool usesStepCurvature;
};

const float kSDFEpsilon = 1e-4;
const float kFlatDiagonalInset = 1.0 - 0.70710678;

vec4 effectTexel(SDFFieldInput field, sampler2D surface, vec2 pixel) {
    if (field.present != 0) {
        return sdfFieldTexel(field, surface, pixel);
    }
    return vec4(0.0);
}

NormalizedSDFField normalizeSDFField(vec4 texel, float effectOffset, bool normalizesDistance) {
    float lengthSquared = dot(texel.yz, texel.yz);
    bool valid = texel.w > 0.5 && lengthSquared > 1e-8;
    float inverseLength = valid ? inversesqrt(lengthSquared) : 0.0;
    float scale = normalizesDistance ? inverseLength : 1.0;
    float depth = scale * -(texel.x + effectOffset);
    float width = max(fwidth(depth), 1e-4);
    return NormalizedSDFField(texel.yz * inverseLength, depth, width, valid);
}

float evaluateHighlightLobe(NormalizedSDFField sampleField, HighlightLightSpec light, float curvature) {
    if (sampleField.depth <= -sampleField.width || light.height <= 1e-4) {
        return 0.0;
    }
    float t = saturate(sampleField.depth / light.height);
    float radial = light.usesStepCurvature ? mix((t < 1.0) ? 1.0 : 0.0, 1.0 - t, curvature) : (1.0 - t);
    float edgeEnvelope =
        saturate(sampleField.depth / sampleField.width + 0.5) *
        saturate((light.height - sampleField.depth) / sampleField.width + 0.5);
    float angular = saturate(
        (dot(light.direction, sampleField.gradient) - light.cosineSpread) / max(1.0 - light.cosineSpread, kSDFEpsilon)
    );
    return radial * edgeEnvelope * angular;
}

float applyHighlightBias(float lobe, float bias) {
    float denominator = max((1.0 - lobe) * bias + 1.0, kSDFEpsilon);
    return lobe / denominator;
}

vec4 sdfGlassDisplacementColor(vec4 texel, SDFGlassDisplacementUniforms u) {
    float height = max(u.parameters.x, 1e-4);
    float curvature = u.parameters.y;
    float depth = -(texel.x + u.parameters.z);
    float mask = depth - u.parameters.w;
    float width = max(fwidth(mask), 1e-4);
    float coverage = saturate(mask / width + 0.5) * texel.w;
    float t = saturate(depth / height);
    float circularProfile = sqrt(max(0.0, 1.0 - (1.0 - t) * (1.0 - t)));
    float flatProfile = 1.0 - ((t < 1.0) ? kFlatDiagonalInset : 0.0);
    float magnitude = mix(flatProfile, circularProfile, curvature);
    vec2 rotation = u.rotation;
    vec2 rotated = vec2(
        rotation.x * texel.y - rotation.y * texel.z,
        rotation.y * texel.y + rotation.x * texel.z
    );
    vec2 displacement = rotated * (1.0 - magnitude) * saturate((height - depth) / width + 0.5);
    return vec4(displacement, coverage, 1.0);
}

vec4 sdfKeyFillHighlightColor(vec4 texel, SDFKeyFillHighlightUniforms u) {
    NormalizedSDFField sampleField = normalizeSDFField(texel, u.effectOffset, u.normalizesDistance != 0);
    if (!sampleField.valid) {
        discard;
    }
    HighlightLightSpec primary = HighlightLightSpec(u.first.x, u.first.y, u.first.z, u.firstDirection, true);
    HighlightLightSpec secondary = HighlightLightSpec(u.second.x, u.second.y, u.second.z, u.secondDirection, true);
    float firstLobe = evaluateHighlightLobe(sampleField, primary, u.curvature);
    float secondLobe = evaluateHighlightLobe(sampleField, secondary, u.curvature);
    if (firstLobe + secondLobe < kSDFEpsilon) {
        discard;
    }
    return applyHighlightBias(firstLobe, primary.bias) * u.firstColor +
        applyHighlightBias(secondLobe, secondary.bias) * u.secondColor;
}

vec4 sdfDiffuseKeyFillHighlightColor(vec4 texel, SDFDiffuseKeyFillHighlightUniforms u) {
    NormalizedSDFField sampleField = normalizeSDFField(texel, u.effectOffset, u.normalizesDistance != 0);
    if (!sampleField.valid) {
        discard;
    }
    vec2 keyDir = u.keyDirection;
    HighlightLightSpec keySpec = HighlightLightSpec(u.key.x, u.key.y, u.key.z, keyDir, true);
    HighlightLightSpec fillSpec = HighlightLightSpec(u.fill.x, u.fill.y, u.fill.z, -keyDir, true);
    HighlightLightSpec diffuseKeySpec = HighlightLightSpec(u.diffuseKey.x, u.diffuseKey.y, u.diffuseKey.z, keyDir, false);
    HighlightLightSpec diffuseFillSpec = HighlightLightSpec(u.diffuseFill.x, u.diffuseFill.y, u.diffuseFill.z, -keyDir, false);

    float keyLobe = evaluateHighlightLobe(sampleField, keySpec, u.curvature);
    float fillLobe = evaluateHighlightLobe(sampleField, fillSpec, u.curvature);
    float diffuseKeyLobe = evaluateHighlightLobe(sampleField, diffuseKeySpec, u.curvature);
    float diffuseFillLobe = evaluateHighlightLobe(sampleField, diffuseFillSpec, u.curvature);
    if (keyLobe + fillLobe + diffuseKeyLobe + diffuseFillLobe < kSDFEpsilon) {
        discard;
    }
    float keyResponse =
        applyHighlightBias(keyLobe, keySpec.bias) + applyHighlightBias(diffuseKeyLobe, diffuseKeySpec.bias);
    float fillResponse =
        applyHighlightBias(fillLobe, fillSpec.bias) + applyHighlightBias(diffuseFillLobe, diffuseFillSpec.bias);
    return keyResponse * u.keyColor + fillResponse * u.fillColor;
}

vec4 sdfVisualizationColor(vec4 texel, SDFVisualizationUniforms u) {
    float distance = texel.x + u.effectOffset;
    float band = fract(abs(distance) * u.frequency) * 0.5 + 0.5;
    vec2 gradientColor = texel.yz * 0.5 + 0.5;
    return vec4(gradientColor * band, (distance < 0.0) ? 0.5 : 1.0, 1.0);
}

#ifdef IPR_SDF_EFFECT_KIND
    #if IPR_SDF_EFFECT_KIND == 0
        layout(std140) uniform SDFEffectParameters {
            SDFGlassDisplacementUniforms effect;
        };
        #define IPR_SDF_EFFECT_COLOR(texel) sdfGlassDisplacementColor(texel, effect)
    #elif IPR_SDF_EFFECT_KIND == 1
        layout(std140) uniform SDFEffectParameters {
            SDFKeyFillHighlightUniforms effect;
        };
        #define IPR_SDF_EFFECT_COLOR(texel) sdfKeyFillHighlightColor(texel, effect)
    #elif IPR_SDF_EFFECT_KIND == 2
        layout(std140) uniform SDFEffectParameters {
            SDFDiffuseKeyFillHighlightUniforms effect;
        };
        #define IPR_SDF_EFFECT_COLOR(texel) sdfDiffuseKeyFillHighlightColor(texel, effect)
    #else
        layout(std140) uniform SDFEffectParameters {
            SDFVisualizationUniforms effect;
        };
        #define IPR_SDF_EFFECT_COLOR(texel) sdfVisualizationColor(texel, effect)
    #endif
#endif

#endif
//
//  Created by ktiays on 2026/11/24.
//  Copyright (c) 2026 ktiays. All rights reserved.
//

// Glass background and foreground optical passes assembled after Common.glsl, Sampling.glsl,
// and SDFElement.glsl.

#ifndef IPR_GLASS_KIND
    #define IPR_GLASS_KIND 0
#endif

#ifdef IPR_VERTEX
void main() {
    gl_Position = iprPosition(vec4(stripCorner(gl_VertexID) * 2.0 - 1.0, 0.0, 1.0));
}
#endif

#ifdef IPR_FRAGMENT

uniform sampler2D source;
uniform sampler2D shape;

#if IPR_GLASS_KIND == 0 || IPR_GLASS_KIND == 1

layout(std140) uniform GlassBackgroundParams {
    vec4 uvMatrix;
    vec4 refraction;
    vec4 outerAndBlur;
    vec4 blurDistances;
    vec4 blurWidths;
    vec4 blurFill;
    vec4 faceMatrix0;
    vec4 faceMatrix1;
    vec4 faceMatrix2;
    vec4 faceAndClamp;
    vec4 bleedMatrix0;
    vec4 bleedMatrix1;
    vec4 bleedMatrix2;
    vec4 bleedParams;
    vec4 bleedBand;
    vec4 dispersion;
    vec4 directions;
    vec4 rimGeometry;
    vec4 rimStyle;
    vec4 ringGeometry;
    vec4 ringStyle;
    vec4 shadowGeometry;
    vec4 shadowBackdrop;
    vec4 shadowMatrix0;
    vec4 shadowMatrix1;
    vec4 shadowMatrix2;
    vec4 shadowBlend;
    vec4 toneHold;
    uvec4 flags;
} params;

layout(std140) uniform GlassDrawUniforms {
    SDFFieldInput field;
    vec4 sourceMap;
    vec4 sourceTextureMap;
    vec4 sourceClamp;
    vec4 shapeMap;
    vec4 shapeClamp;
    vec4 quad;
    vec2 partHalfExtent;
    vec2 partInner;
    vec4 outerRect;
    int perCorner;
    int nineParts;
    int drawsCenter;
    int outerParts;
    float edrScale;
} glassDraw;

#else

layout(std140) uniform GlassDrawUniforms {
    SDFFieldInput field;
    vec4 sourceMap;
    vec4 sourceTextureMap;
    vec4 sourceClamp;
    vec4 shapeMap;
    vec4 shapeClamp;
    vec4 quad;
    vec2 partHalfExtent;
    vec2 partInner;
    vec4 outerRect;
    int perCorner;
    int nineParts;
    int drawsCenter;
    int outerParts;
    float edrScale;
} glassDraw;

layout(std140) uniform GlassForegroundParams {
    vec4 uvMatrix;
    vec4 refraction;
    vec4 dispersion;
    vec4 directions;
    vec4 edgeFade;
} fgParams;

#endif

layout(location = 0) out vec4 fragColor;

const float kEps = 1e-6;
const float kWidthFloor = 1e-4;

vec2 rotate2D(vec2 v, vec2 cs) {
    return vec2(cs.x * v.x - cs.y * v.y, cs.y * v.x + cs.x * v.y);
}

vec2 projectNormalToUV(vec2 normal, vec4 uvMatrix) {
    return vec2(dot(uvMatrix.xy, normal), dot(uvMatrix.zw, normal));
}

vec2 dispersionAxisUV(vec2 normal, vec2 dirCS, vec4 uvMatrix) {
    vec2 tangent = vec2(-normal.y, normal.x);
    return projectNormalToUV(tangent * dirCS.x + normal * dirCS.y, uvMatrix);
}

float bevelDisplacement(float depth, float offset, float amount, float height) {
    if (amount == 0.0) {
        return 0.0;
    }
    float effectiveDepth = depth - offset;
    if (height <= 0.0) {
        return effectiveDepth <= 0.0 ? amount : 0.0;
    }
    float u = saturate(effectiveDepth / height);
    return amount * (1.0 - sqrt(max(0.0, u * (2.0 - u))));
}

vec4 glassElement(vec2 p, bool useBox, bool perCorner) {
    SDFFieldInput field = glassDraw.field;
    return sdfElementTexel(
        p,
        field.halfSize,
        field.radii,
        field.blend,
        perCorner && !useBox,
        field.ovalization,
        field.gradientMatrix,
        useBox
    );
}

struct GlassPartRegion {
    bool visible;
    bool insideElement;
    bool useBox;
    bool perCorner;
};

GlassPartRegion glassPartRegion(vec2 p) {
    vec2 a = abs(p);
    bool perCorner = glassDraw.perCorner != 0;
    if (any(greaterThan(a, glassDraw.partHalfExtent))) {
        bool inOuter = glassDraw.outerParts != 0 &&
            all(greaterThanEqual(p, glassDraw.outerRect.xy)) &&
            all(lessThanEqual(p, glassDraw.outerRect.zw));
        return GlassPartRegion(inOuter, false, false, perCorner);
    }
    if (glassDraw.nineParts == 0) {
        return GlassPartRegion(true, true, false, perCorner);
    }
    bool cornerX = a.x >= glassDraw.partInner.x;
    bool cornerY = a.y >= glassDraw.partInner.y;
    if (cornerX && cornerY) {
        return GlassPartRegion(true, true, false, perCorner);
    }
    if (!cornerX && !cornerY && glassDraw.drawsCenter == 0) {
        return GlassPartRegion(false, true, true, perCorner);
    }
    return GlassPartRegion(true, true, true, perCorner);
}

vec2 glassSourcePoint(vec2 position) {
    return position * glassDraw.sourceMap.xy + glassDraw.sourceMap.zw;
}

bool glassInsideQuad(vec2 position) {
    return all(greaterThanEqual(position, glassDraw.quad.xy)) && all(lessThan(position, glassDraw.quad.zw));
}

vec2 glassSDFPoint(vec2 position) {
    SDFFieldInput field = glassDraw.field;
    return vec2(dot(field.elementMatrix.xz, position), dot(field.elementMatrix.yw, position)) + field.elementOffset;
}

#if IPR_GLASS_KIND == 0 || IPR_GLASS_KIND == 1

const uint kGlassFlagRefraction = 1u << 0u;
const uint kGlassFlagBlurFill = 1u << 1u;
const uint kGlassFlagBleed = 1u << 2u;
const uint kGlassFlagRimHighlight = 1u << 3u;
const uint kGlassFlagRingShadow = 1u << 4u;
const uint kGlassFlagDropShadow = 1u << 5u;
const uint kGlassFlagDispersion = 1u << 6u;
const uint kGlassFlagSkipsBaseLevel = 1u << 7u;
const vec3 kRec709Luma = vec3(0.2126, 0.7152, 0.0722);

struct GlassSurface {
    vec2 sourceUV;
    vec2 shadowField;
    vec2 ringField;
    float distance;
    float aaWidth;
    vec2 normal;
    float coverage;
    float shapeWeight;
    vec2 uvAxis;
    vec4 sourceClamp;
    float edrScale;
};

float hermiteRamp(float x, float edge0, float edge1) {
    float span = edge1 - edge0;
    if (abs(span) < kEps) {
        return x >= edge0 ? 1.0 : 0.0;
    }
    float t = saturate((x - edge0) / span);
    return t * t * (3.0 - 2.0 * t);
}

float blurSigmaToLod(float sigma, bool skipsBaseLevel) {
    if (sigma <= 0.0) {
        return 0.0;
    }
    float baseOffset = skipsBaseLevel ? 0.25 : 1.0;
    return 0.5 * log2(max(1.0, baseOffset + (12.0 / 11.0) * sigma * sigma));
}

float evaluateLayeredBlurSigma(float d, vec4 dists, vec4 widths, float baseSigma) {
    float w = widths.x;
    if (d > dists.x) {
        if (d < dists.y) {
            float span = dists.y - dists.x;
            w = span > kEps ? mix(widths.x, widths.y, (d - dists.x) / span) : widths.y;
        } else if (d < dists.z) {
            float span = dists.z - dists.y;
            w = span > kEps ? mix(widths.y, widths.z, (d - dists.y) / span) : widths.z;
        } else if (d < dists.w) {
            float span = dists.w - dists.z;
            w = span > kEps ? mix(widths.z, widths.w, (d - dists.z) / span) : widths.w;
        } else {
            w = widths.w;
        }
    }
    return baseSigma * w;
}

vec4 sampleBackdrop(vec2 uv, float lod, vec4 clampRect) {
    return textureLod(source, clamp(uv, clampRect.xy, clampRect.zw), lod);
}

vec3 unpremultiplySafe(vec4 color) {
    return color.rgb / max(color.a, kEps);
}

vec3 applyColorMatrix3x4(vec3 rgb, vec4 row0, vec4 row1, vec4 row2) {
    return vec3(dot(rgb, row0.xyz), dot(rgb, row1.xyz), dot(rgb, row2.xyz)) + vec3(row0.w, row1.w, row2.w);
}

vec3 applyLuminanceCeiling(vec3 rgb, float maxLuma) {
    if (maxLuma >= 0.9999) {
        return rgb;
    }
    float luma = max(dot(rgb, kRec709Luma), 0.0);
    float scale = maxLuma / max(maxLuma + (1.0 - maxLuma) * luma, kEps);
    return rgb * scale;
}

vec3 applyFaceTransfer(vec3 rgb) {
    vec3 rolled = applyLuminanceCeiling(rgb, params.faceAndClamp.y);
    return applyColorMatrix3x4(rolled, params.faceMatrix0, params.faceMatrix1, params.faceMatrix2);
}

vec4 sampleSpectralDispersion(vec2 center, vec2 offset, float lod, vec4 clampRect) {
    if (dot(offset, offset) < 1e-12) {
        return sampleBackdrop(center, lod, clampRect);
    }
    float taps[5] = float[5](-1.0, -0.5, 0.0, 0.5, 1.0);
    vec3 weights[5] = vec3[5](
        vec3(0.00, 0.00, 0.65),
        vec3(0.00, 0.25, 0.35),
        vec3(0.00, 0.50, 0.00),
        vec3(0.35, 0.25, 0.00),
        vec3(0.65, 0.00, 0.00)
    );
    vec3 accumRGB = vec3(0.0);
    float accumAlpha = 0.0;
    for (int i = 0; i < 5; ++i) {
        vec4 s = sampleBackdrop(center + taps[i] * offset, lod, clampRect);
        accumRGB += unpremultiplySafe(s) * weights[i];
        accumAlpha += s.a;
    }
    float meanAlpha = accumAlpha * 0.2;
    return vec4(accumRGB * meanAlpha, meanAlpha);
}

float evaluateRimHighlight(GlassSurface surface) {
    float height = params.rimGeometry.x;
    float amount = params.rimGeometry.w;
    if (height <= 0.0 || amount <= 0.0 || surface.shapeWeight <= 0.0) {
        return 0.0;
    }
    float offset = params.rimGeometry.y;
    float shifted = offset + surface.distance;
    float depth = -shifted;
    float halfWidth = surface.aaWidth * 0.5;
    bool exteriorStroke = (offset < 0.0) && (abs(height + offset) < 1e-3);
    if (shifted >= halfWidth || (exteriorStroke ? (surface.coverage >= 1.0) : (depth >= height + halfWidth))) {
        return 0.0;
    }
    float invWidth = 1.0 / surface.aaWidth;
    float outerEdge = saturate(depth * invWidth + 0.5);
    float innerEdge = 1.0 - surface.coverage;
    float radial = 1.0;
    if (!exteriorStroke) {
        innerEdge = saturate((height - depth) * invWidth + 0.5);
        float t = 1.0 - saturate(depth / height);
        radial = t * t * (3.0 - 2.0 * t);
    }
    float envelope = radial * surface.shapeWeight * innerEdge * outerEdge;

    float cosSpread = params.rimGeometry.z;
    float alignment = abs(dot(params.directions.zw, surface.normal));
    float lobe = saturate((alignment - cosSpread) / max(1.0 - cosSpread, kEps));
    float angular = pow(lobe, 1.0 + amount);
    return envelope * angular;
}

float evaluateRingShadow(GlassSurface surface) {
    float opacity = params.ringStyle.x;
    float interiorMask = params.ringStyle.y;
    if (opacity <= 0.0 || (surface.coverage <= 0.0 && interiorMask >= 1.0)) {
        return 0.0;
    }
    float invRadius = 1.0 / max(params.ringGeometry.w, kEps);
    float r0 = surface.ringField.x * invRadius;
    float r1 = r0 + params.ringGeometry.z * invRadius;
    float band = saturate(
        gaussianShadowFalloff(r0 * kInverseSqrt2) - gaussianShadowFalloff(r1 * kInverseSqrt2)
    );
    return opacity * surface.ringField.y * band * mix(1.0, surface.coverage, interiorMask);
}

vec4 evaluateDropShadow(GlassSurface surface, bool skipsBaseLevel, out float shadowCoverage) {
    shadowCoverage = 0.0;
    if (surface.coverage >= 1.0 || params.shadowGeometry.w <= 0.0) {
        return vec4(0.0);
    }
    float invRadius = 1.0 / max(params.shadowGeometry.z, kEps);
    float falloff = gaussianShadowFalloff(surface.shadowField.x * invRadius);
    shadowCoverage = falloff * surface.shadowField.y * params.shadowGeometry.w;

    float contribution = params.shadowBlend.x;
    float fillAlpha = params.shadowBlend.y;
    vec4 shadowTint;
    if (contribution > kEps) {
        float shift = bevelDisplacement(
            -surface.distance, params.shadowBackdrop.z, params.shadowBackdrop.x, params.shadowBackdrop.y
        );
        vec2 readUV = surface.sourceUV + shift * surface.uvAxis;
        float lod = blurSigmaToLod(params.shadowBackdrop.w, skipsBaseLevel);
        vec3 straight = unpremultiplySafe(sampleBackdrop(readUV, lod, surface.sourceClamp));
        vec3 matrixRGB = vec3(
            dot(straight, params.shadowMatrix0.xyz),
            dot(straight, params.shadowMatrix1.xyz),
            dot(straight, params.shadowMatrix2.xyz)
        ) * contribution + vec3(params.shadowMatrix0.w, params.shadowMatrix1.w, params.shadowMatrix2.w);
        shadowTint = vec4(matrixRGB, mix(fillAlpha, 1.0, contribution));
    } else {
        shadowTint = vec4(params.shadowMatrix0.w, params.shadowMatrix1.w, params.shadowMatrix2.w, fillAlpha);
    }
    return shadowTint * shadowCoverage;
}

vec4 evaluateFaceLayer(GlassSurface surface) {
    if (surface.coverage <= 0.0) {
        return vec4(0.0);
    }
    uint f = params.flags.x;
    bool hasRefraction = (f & kGlassFlagRefraction) != 0u;
    bool hasBlurFill = (f & kGlassFlagBlurFill) != 0u;
    bool hasBleed = (f & kGlassFlagBleed) != 0u;
    bool hasDispersion = (f & kGlassFlagDispersion) != 0u;
    bool skipsBaseLevel = (f & kGlassFlagSkipsBaseLevel) != 0u;

    float depth = -surface.distance;
    float baseSigma = params.outerAndBlur.w;
    vec4 primarySample;

    if (hasRefraction || hasDispersion) {
        float innerShift = bevelDisplacement(depth, 0.0, params.refraction.x, params.refraction.y);
        float sigma = evaluateLayeredBlurSigma(surface.distance + innerShift, params.blurDistances, params.blurWidths, baseSigma);
        float lod = blurSigmaToLod(sigma, skipsBaseLevel);
        vec2 refractedUV = surface.sourceUV + innerShift * surface.uvAxis;
        if (hasDispersion) {
            float amp = bevelDisplacement(depth, params.dispersion.z, params.dispersion.x, params.dispersion.y);
            vec2 dispDir = dispersionAxisUV(surface.normal, params.directions.xy, params.uvMatrix);
            primarySample = sampleSpectralDispersion(refractedUV, amp * dispDir, lod, surface.sourceClamp);
        } else {
            primarySample = sampleBackdrop(refractedUV, lod, surface.sourceClamp);
        }
    } else {
        float lod = blurSigmaToLod(baseSigma * params.blurWidths.x, skipsBaseLevel);
        primarySample = sampleBackdrop(surface.sourceUV, lod, surface.sourceClamp);
    }

    vec4 face = vec4(unpremultiplySafe(primarySample), 1.0);

    if (hasBlurFill) {
        float fillLod = blurSigmaToLod(params.blurFill.x, skipsBaseLevel);
        vec3 fillRGB = unpremultiplySafe(sampleBackdrop(surface.sourceUV, fillLod, surface.sourceClamp));
        float darken = params.blurFill.y;
        float lighten = params.blurFill.z;
        vec3 blended =
            lighten * max(face.rgb, fillRGB) + darken * min(face.rgb, fillRGB) + (1.0 - darken - lighten) * face.rgb;
        face = vec4(mix(blended, fillRGB, params.blurFill.w), 1.0);
    }

    if (hasRefraction && params.outerAndBlur.z > 0.0) {
        float mixFactor = hermiteRamp(surface.distance, params.outerAndBlur.x, params.outerAndBlur.y);
        if (mixFactor > 0.0) {
            float outerShift = bevelDisplacement(depth, 0.0, params.refraction.z, params.refraction.w);
            float outerSigma =
                evaluateLayeredBlurSigma(surface.distance + outerShift, params.blurDistances, params.blurWidths, baseSigma);
            vec2 outerUV = surface.sourceUV + outerShift * surface.uvAxis;
            vec4 outerSample =
                sampleBackdrop(outerUV, blurSigmaToLod(outerSigma, skipsBaseLevel), surface.sourceClamp);
            face = mix(face, vec4(unpremultiplySafe(outerSample), outerSample.a), params.outerAndBlur.z * mixFactor);
        }
    }

    float faceOpacity = params.faceAndClamp.x;
    if (faceOpacity > 0.0) {
        face = vec4(mix(face.rgb, applyFaceTransfer(face.rgb), faceOpacity), face.a);
    }

    if (hasBleed) {
        float band = hermiteRamp(surface.distance, params.bleedBand.x, params.bleedBand.y);
        if (band > 0.0) {
            float bleedShift = bevelDisplacement(depth, 0.0, params.bleedParams.x, params.bleedParams.y);
            vec2 bleedUV = surface.sourceUV + bleedShift * surface.uvAxis;
            float bleedLod = blurSigmaToLod(params.bleedParams.z, skipsBaseLevel);
            vec3 bleedSrc = unpremultiplySafe(sampleBackdrop(bleedUV, bleedLod, surface.sourceClamp));
            vec3 bleedRGB = applyColorMatrix3x4(bleedSrc, params.bleedMatrix0, params.bleedMatrix1, params.bleedMatrix2);
            float luma = saturate(dot(face.rgb, kRec709Luma));
            float tone = params.bleedBand.z > 0.5 ? luma : (1.0 - luma);
            float weight = band * (tone * tone * tone) * params.bleedParams.w;
            face = vec4(mix(face.rgb, bleedRGB, weight), face.a);
        }
    }

    return face;
}

vec4 applyRimLighting(vec4 composited, float highlight, GlassSurface surface) {
    vec3 rgb = composited.rgb;
    vec3 backdrop = vec3(0.0);
    if (composited.a < 1.0) {
        backdrop = unpremultiplySafe(sampleBackdrop(surface.sourceUV, 0.0, surface.sourceClamp));
        vec3 exterior = backdrop;
        float faceOpacity = params.faceAndClamp.x;
        if (faceOpacity > 0.0) {
            vec3 transferred = applyFaceTransfer(backdrop);
            exterior = mix(backdrop, transferred, faceOpacity * highlight);
        }
        rgb = exterior * (1.0 - composited.a) + composited.rgb;
    }
    float bias = params.rimStyle.x * highlight;
    vec3 lit = bias < 0.0 ? (rgb * exp(2.0 * bias)) : (vec3(1.0) - (vec3(1.0) - rgb) * exp(-2.0 * bias));
    float extension = params.rimStyle.y * highlight;
    float litAlpha = composited.a + (1.0 - composited.a) * extension;
    return vec4(lit - (1.0 - litAlpha) * backdrop, litAlpha);
}

vec4 applyToneHoldAndClamp(vec4 color, float distance, float edrScale) {
    if (params.toneHold.x > 0.0) {
        float holdRamp = 1.0 - hermiteRamp(distance, params.toneHold.y, params.toneHold.z);
        float clampedAlpha = saturate(color.a);
        vec4 held = vec4(params.toneHold.w * unpremultiplySafe(color) * clampedAlpha, clampedAlpha);
        color = mix(color, held, holdRamp * params.toneHold.x);
    }
    float clampLimit = params.faceAndClamp.z;
    if (clampLimit > 0.0) {
        vec3 straight = unpremultiplySafe(color);
        if (params.faceAndClamp.w > 0.5) {
            float peak = max(max(straight.x, straight.y), straight.z);
            if (peak > clampLimit) {
                straight *= clampLimit / peak;
            }
        } else {
            straight = clamp(straight, vec3(0.0), vec3(clampLimit));
        }
        color = vec4(straight * color.a, color.a);
    }
    return vec4(edrScale * color.rgb, color.a);
}

vec4 shadeGlassBackground(GlassSurface surface) {
    uint f = params.flags.x;
    bool hasRim = (f & kGlassFlagRimHighlight) != 0u;
    bool hasRing = (f & kGlassFlagRingShadow) != 0u;
    bool hasShadow = (f & kGlassFlagDropShadow) != 0u;
    bool skipsBaseLevel = (f & kGlassFlagSkipsBaseLevel) != 0u;

    float highlight = hasRim ? evaluateRimHighlight(surface) : 0.0;
    float ring = hasRing ? evaluateRingShadow(surface) : 0.0;

    float shadowCoverage = 0.0;
    vec4 shadow = hasShadow ? evaluateDropShadow(surface, skipsBaseLevel, shadowCoverage) : vec4(0.0);
    if (surface.coverage <= 0.0 && shadowCoverage < kEps && highlight < kEps && ring < kEps) {
        return vec4(0.0);
    }

    vec4 face = evaluateFaceLayer(surface);
    vec4 composited = mix(shadow, face, surface.coverage);
    if (hasRing && ring > 0.0) {
        composited = composited * (1.0 - ring) + vec4(0.0, 0.0, 0.0, ring);
    }
    if (hasRim && highlight > kEps) {
        composited = applyRimLighting(composited, highlight, surface);
    }
    return applyToneHoldAndClamp(composited, surface.distance, surface.edrScale);
}

#if IPR_GLASS_KIND == 0

void main() {
    vec2 position = gl_FragCoord.xy;
    bool visible = glassInsideQuad(position);
    vec2 shapeUV = position * glassDraw.shapeMap.xy + glassDraw.shapeMap.zw;
    vec4 shapeClamp = glassDraw.shapeClamp;
    vec4 field = texture(shape, clamp(shapeUV, shapeClamp.xy, shapeClamp.zw));
    float d = field.x;
    float fw = max(fwidth(d), kWidthFloor);
    if (!visible) {
        fragColor = vec4(0.0);
        return;
    }
    float cov = field.w * saturate(-d / fw + 0.5);
    vec2 shadowField = vec2(0.0);
    if ((params.flags.x & kGlassFlagDropShadow) != 0u && cov < 1.0) {
        shadowField = texture(shape, clamp(shapeUV + params.shadowGeometry.xy, shapeClamp.xy, shapeClamp.zw)).xw;
    }
    vec2 ringField = vec2(0.0);
    if ((params.flags.x & kGlassFlagRingShadow) != 0u && (cov > 0.0 || params.ringStyle.y < 1.0)) {
        ringField = texture(shape, clamp(shapeUV + params.ringGeometry.xy, shapeClamp.xy, shapeClamp.zw)).xw;
    }
    vec2 normal = field.yz;
    GlassSurface surface = GlassSurface(
        glassSourcePoint(position),
        shadowField,
        ringField,
        d,
        fw,
        normal,
        cov,
        field.w,
        projectNormalToUV(normal, params.uvMatrix),
        glassDraw.sourceClamp,
        glassDraw.edrScale
    );
    fragColor = shadeGlassBackground(surface);
}

#else

void main() {
    vec2 position = gl_FragCoord.xy;
    vec2 sdfPoint = glassSDFPoint(position);
    vec2 sourceUV = glassSourcePoint(position);
    GlassPartRegion part = glassPartRegion(sdfPoint);
    vec4 element = glassElement(sdfPoint, part.useBox, part.perCorner);
    float rawWidth = max(fwidth(element.x), kWidthFloor);
    if (!part.visible) {
        fragColor = vec4(0.0);
        return;
    }
    bool insideElement = part.insideElement;
    float d = insideElement ? element.x : 0.0;
    vec2 normal = insideElement ? element.yz : vec2(0.0);
    float fw = insideElement ? rawWidth : kWidthFloor;
    float cov = insideElement ? (element.w * saturate(-d / fw + 0.5)) : 0.0;

    vec2 shadowField = vec2(0.0);
    if ((params.flags.x & kGlassFlagDropShadow) != 0u && cov < 1.0) {
        shadowField = glassElement(sdfPoint + params.shadowGeometry.xy, false, part.perCorner).xw;
    }
    vec2 ringField = vec2(0.0);
    if ((params.flags.x & kGlassFlagRingShadow) != 0u && (cov > 0.0 || params.ringStyle.y < 1.0)) {
        ringField = glassElement(sdfPoint + params.ringGeometry.xy, false, part.perCorner).xw;
    }
    GlassSurface surface = GlassSurface(
        sourceUV,
        shadowField,
        ringField,
        d,
        fw,
        normal,
        cov,
        insideElement ? 1.0 : 0.0,
        projectNormalToUV(normal, params.uvMatrix),
        glassDraw.sourceClamp,
        glassDraw.edrScale
    );
    fragColor = shadeGlassBackground(surface);
}

#endif

#else

vec4 sampleForegroundSource(vec2 position) {
    vec2 uv = position * glassDraw.sourceTextureMap.xy + glassDraw.sourceTextureMap.zw;
    return texture(source, clamp(uv, glassDraw.sourceClamp.xy, glassDraw.sourceClamp.zw));
}

vec4 sampleForegroundDispersion(vec2 center, vec2 offset) {
    if (dot(offset, offset) < 1e-12) {
        vec4 s = sampleForegroundSource(center);
        return vec4(s.rgb / max(s.a, kEps), s.a);
    }
    float taps[5] = float[5](-1.0, -0.5, 0.0, 0.5, 1.0);
    vec3 weights[5] = vec3[5](
        vec3(0.00, 0.00, 0.65),
        vec3(0.00, 0.25, 0.35),
        vec3(0.00, 0.50, 0.00),
        vec3(0.35, 0.25, 0.00),
        vec3(0.65, 0.00, 0.00)
    );
    vec3 accumRGB = vec3(0.0);
    float accumAlpha = 0.0;
    for (int i = 0; i < 5; ++i) {
        vec4 s = sampleForegroundSource(center + taps[i] * offset);
        accumRGB += (s.rgb / max(s.a, kEps)) * weights[i];
        accumAlpha += s.a;
    }
    return vec4(accumRGB, accumAlpha * 0.2);
}

vec4 shadeGlassForeground(vec2 sourcePoint, vec4 shapeField, bool visible, float edrScale) {
    float d = shapeField.x;
    float derivativeWidth = fwidth(d);
    if (!visible || shapeField.w < 0.001) {
        return vec4(0.0);
    }
    float coverage = saturate(0.5 - d / max(derivativeWidth, 1e-4)) * shapeField.w;
    float depth = -d;
    vec2 normal = shapeField.yz;

    vec2 refractionAxis = projectNormalToUV(rotate2D(normal, fgParams.directions.xy), fgParams.uvMatrix);
    float refractionMagnitude = bevelDisplacement(
        depth, fgParams.refraction.z, fgParams.refraction.x, fgParams.refraction.y
    );
    vec2 refractedCenter = sourcePoint + refractionMagnitude * refractionAxis;

    vec2 dispersionAxis = dispersionAxisUV(normal, fgParams.directions.zw, fgParams.uvMatrix);
    float dispersionMagnitude = bevelDisplacement(
        depth, fgParams.dispersion.z, fgParams.dispersion.x, fgParams.dispersion.y
    );
    vec2 dispersionOffset = dispersionMagnitude * dispersionAxis;

    vec4 dispersed = sampleForegroundDispersion(refractedCenter, dispersionOffset);
    float alpha = coverage * dispersed.a;
    vec4 premultiplied = vec4(dispersed.rgb * (alpha * edrScale), alpha);
    float edgeSpan = fgParams.edgeFade.y - fgParams.edgeFade.x;
    float edgeRamp = abs(edgeSpan) > kEps
        ? saturate((d - fgParams.edgeFade.x) / edgeSpan)
        : (d >= fgParams.edgeFade.x ? 1.0 : 0.0);
    float edgeMaskOpacity = mix(fgParams.edgeFade.z, fgParams.edgeFade.w, edgeRamp);
    return (1.0 - edgeMaskOpacity) * premultiplied;
}

#if IPR_GLASS_KIND == 2

void main() {
    vec2 position = gl_FragCoord.xy;
    vec2 shapeUV = position * glassDraw.shapeMap.xy + glassDraw.shapeMap.zw;
    vec4 field = texture(shape, clamp(shapeUV, glassDraw.shapeClamp.xy, glassDraw.shapeClamp.zw));
    fragColor = shadeGlassForeground(glassSourcePoint(position), field, glassInsideQuad(position), glassDraw.edrScale);
}

#else

void main() {
    vec2 position = gl_FragCoord.xy;
    vec2 sdfPoint = glassSDFPoint(position);
    GlassPartRegion part = glassPartRegion(sdfPoint);
    vec4 field = glassElement(sdfPoint, part.useBox, part.perCorner);
    fragColor = shadeGlassForeground(glassSourcePoint(position), field, part.visible, glassDraw.edrScale);
}

#endif

#endif

#endif
