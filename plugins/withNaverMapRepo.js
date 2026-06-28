/**
 * Naver Maps SDK Maven 저장소를 settings.gradle에 추가하는 config plugin.
 * EAS Build (Gradle 9+) 환경에서는 저장소를 settings.gradle의
 * dependencyResolutionManagement > repositories 블록에 선언해야 합니다.
 */
const { withSettingsGradle } = require('@expo/config-plugins');

const NAVER_MAVEN_URL = 'https://naver.jfrog.io/artifactory/maven/';

const withNaverMapRepo = (config) => {
  return withSettingsGradle(config, (config) => {
    const contents = config.modResults.contents;

    if (contents.includes(NAVER_MAVEN_URL)) {
      return config; // 이미 추가됨
    }

    // dependencyResolutionManagement { repositories { ... } } 블록 안에 삽입
    config.modResults.contents = contents.replace(
      /(dependencyResolutionManagement\s*\{[\s\S]*?repositories\s*\{)/,
      `$1\n        maven { url "${NAVER_MAVEN_URL}" }`
    );

    return config;
  });
};

module.exports = withNaverMapRepo;
