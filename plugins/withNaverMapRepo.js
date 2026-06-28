/**
 * Naver Maps Maven 저장소 추가 plugin.
 *
 * 문제: Gradle 9 PREFER_SETTINGS 모드에서 @mj-studio/react-native-naver-map이
 *      자체 repositories {} 블록을 선언하여 settings.gradle 저장소를 무시함.
 *
 * 해결:
 *  1. settings.gradle의 repositoriesMode를 PREFER_PROJECT으로 변경
 *  2. root build.gradle에 allprojects { repositories { naver } } 추가
 *     → allprojects는 모든 서브프로젝트에 저장소를 병합(merge)함
 */
const { withProjectBuildGradle, withSettingsGradle } = require('@expo/config-plugins');

const NAVER_MAVEN_URL = 'https://naver.jfrog.io/artifactory/maven/';

/** root android/build.gradle에 allprojects 블록 추가 */
const withNaverAllprojects = (config) => {
  return withProjectBuildGradle(config, (config) => {
    if (config.modResults.contents.includes(NAVER_MAVEN_URL)) return config;

    config.modResults.contents =
      config.modResults.contents.trimEnd() +
      `\n\nallprojects {\n    repositories {\n        maven { url "${NAVER_MAVEN_URL}" }\n    }\n}\n`;

    return config;
  });
};

/** settings.gradle의 repositoriesMode를 PREFER_PROJECT으로 변경 */
const withPreferProjectRepos = (config) => {
  return withSettingsGradle(config, (config) => {
    config.modResults.contents = config.modResults.contents.replace(
      'RepositoriesMode.PREFER_SETTINGS',
      'RepositoriesMode.PREFER_PROJECT'
    );
    return config;
  });
};

module.exports = (config) => {
  config = withNaverAllprojects(config);
  config = withPreferProjectRepos(config);
  return config;
};
