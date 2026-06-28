#!/usr/bin/env bash
set -eox pipefail

echo "[EAS Hook] Starting post-install hook..."

# Gradle init script로 Naver Maven 저장소를 전역 추가.
# beforeSettings 훅은 settings.gradle 평가 전에 실행되어
# dependencyResolutionManagement repos에 Naver URL을 주입함.
GRADLE_INIT_DIR="${HOME}/.gradle/init.d"
mkdir -p "$GRADLE_INIT_DIR"

cat > "$GRADLE_INIT_DIR/naver-maven.gradle" << 'GRADLE_EOF'
// Naver Maps Maven 저장소를 모든 프로젝트의 settings-level 저장소에 추가
gradle.beforeSettings { settings ->
    settings.dependencyResolutionManagement.repositories.maven {
        url = uri("https://naver.jfrog.io/artifactory/maven/")
    }
}

// 추가로 allprojects에도 주입 (fallback)
gradle.projectsLoaded { gradle ->
    gradle.rootProject.allprojects {
        repositories {
            maven { url "https://naver.jfrog.io/artifactory/maven/" }
        }
    }
}
GRADLE_EOF

echo "[EAS Hook] Created Gradle init script at: $GRADLE_INIT_DIR/naver-maven.gradle"
cat "$GRADLE_INIT_DIR/naver-maven.gradle"
echo "[EAS Hook] Done."
