/**
 * Naver Maps Maven 저장소 추가 plugin.
 *
 * node_modules 패치는 patch-package(postinstall)가 담당.
 * 이 플러그인은 settings.gradle에 Naver URL을 추가하는 역할만 함 (fallback).
 */
const { withSettingsGradle } = require('@expo/config-plugins');

const NAVER_MAVEN_URL = 'https://naver.jfrog.io/artifactory/maven/';

module.exports = (config) => {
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
