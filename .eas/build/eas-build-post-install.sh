#!/usr/bin/env bash
set -eox pipefail

# Gradle init script로 Naver Maven 저장소를 전역 추가.
# init.d 스크립트는 모든 build.gradle 실행 전에 처리되므로
# 서브프로젝트의 repositories {} 선언과 무관하게 항상 적용됨.

GRADLE_INIT_DIR="${HOME}/.gradle/init.d"
mkdir -p "$GRADLE_INIT_DIR"

cat > "$GRADLE_INIT_DIR/naver-maven.gradle" << 'GRADLE_EOF'
gradle.projectsLoaded {
    rootProject.allprojects {
        repositories {
            maven { url 'https://naver.jfrog.io/artifactory/maven/' }
        }
    }
}
GRADLE_EOF

echo "[EAS Hook] Created Gradle init script:"
cat "$GRADLE_INIT_DIR/naver-maven.gradle"
echo "[EAS Hook] Done."
