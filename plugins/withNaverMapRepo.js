/**
 * Naver Maps Maven 저장소 추가 plugin.
 *
 * 문제: @mj-studio/react-native-naver-map의 android/build.gradle이 자체
 *      repositories {} 블록을 선언하여 Gradle 9의 settings.gradle 저장소를 무시함.
 *
 * 해결: EAS prebuild 시점에 해당 build.gradle에 직접 Naver Maven URL을 추가.
 */
const { withDangerousMod, withSettingsGradle } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const NAVER_MAVEN_URL = 'https://naver.jfrog.io/artifactory/maven/';

/** 1) @mj-studio/react-native-naver-map/android/build.gradle 직접 패치 */
const withPatchNaverBuildGradle = (config) => {
  return withDangerousMod(config, [
    'android',
    async (config) => {
      const buildGradlePath = path.join(
        config.modRequest.projectRoot,
        'node_modules/@mj-studio/react-native-naver-map/android/build.gradle'
      );

      if (!fs.existsSync(buildGradlePath)) {
        console.warn('[withNaverMapRepo] build.gradle not found:', buildGradlePath);
        return config;
      }

      let content = fs.readFileSync(buildGradlePath, 'utf8');
      if (content.includes(NAVER_MAVEN_URL)) {
        return config; // 이미 추가됨
      }

      // repositories { mavenCentral() google() } 블록에 추가
      content = content.replace(
        /(repositories\s*\{[\s\S]*?mavenCentral\(\)[\s\S]*?google\(\))/,
        `$1\n  maven { url '${NAVER_MAVEN_URL}' }`
      );

      fs.writeFileSync(buildGradlePath, content);
      console.log('[withNaverMapRepo] ✅ Naver Maven URL added to naver-map build.gradle');
      return config;
    },
  ]);
};

/** 2) settings.gradle에도 추가 (fallback) */
const withNaverSettingsRepo = (config) => {
  return withSettingsGradle(config, (config) => {
    const contents = config.modResults.contents;
    if (contents.includes(NAVER_MAVEN_URL)) return config;

    config.modResults.contents = contents.replace(
      /(dependencyResolutionManagement\s*\{[\s\S]*?repositories\s*\{)/,
      `$1\n        maven { url "${NAVER_MAVEN_URL}" }`
    );
    return config;
  });
};

module.exports = (config) => {
  config = withPatchNaverBuildGradle(config);
  config = withNaverSettingsRepo(config);
  return config;
};
