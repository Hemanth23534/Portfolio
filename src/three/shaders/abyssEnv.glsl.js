/**
 * Shared GLSL underwater environment chunk injected into all custom ShaderMaterial
 * scenes for unified exponential depth fog, cursor-following matrix-green torch light,
 * and expanding neon sonar ping waves.
 */
export const ABYSS_ENV_GLSL = /* glsl */ `
  uniform float uTime;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform vec3 uThemeCanvas;
  uniform vec3 uThemePrimary;
  uniform vec3 uThemeSecondary;
  uniform vec3 uTorchPos;
  uniform float uTorchStrength;
  uniform vec3 uSonarOrigin;
  uniform float uSonarAge;
  uniform float uSonarActive;

  vec3 abyssFog(vec3 color, float viewDist) {
    float f = 1.0 - exp(-pow(viewDist * uFogDensity, 1.65));
    return mix(color, mix(uFogColor, uThemeCanvas, 0.35), clamp(f, 0.0, 1.0));
  }

  float abyssTorchFactor(vec3 worldPos) {
    if (uTorchStrength <= 0.001) return 0.0;
    float d = length(worldPos.xy - uTorchPos.xy);
    float zFade = smoothstep(10.0, 0.0, abs(worldPos.z - uTorchPos.z));
    float beam = exp(-d * d * 0.11) * zFade;
    return beam * uTorchStrength;
  }

  float abyssSonarWave(vec3 worldPos) {
    if (uSonarActive <= 0.001 || uSonarAge < 0.0 || uSonarAge > 2.8) return 0.0;
    float radius = uSonarAge * 7.8;
    float dist = length(worldPos - uSonarOrigin);
    float band = 1.0 - smoothstep(0.0, 0.85, abs(dist - radius));
    float fade = (1.0 - uSonarAge / 2.8) * uSonarActive;
    return band * fade;
  }

  vec3 abyssApplyEnv(vec3 baseColor, vec3 worldPos, float viewDist) {
    float torch = abyssTorchFactor(worldPos);
    float sonar = abyssSonarWave(worldPos);
    vec3 lit = baseColor + uThemePrimary * torch * 0.42;
    lit += uThemeSecondary * sonar * 0.72;
    return abyssFog(lit, viewDist);
  }
`;
