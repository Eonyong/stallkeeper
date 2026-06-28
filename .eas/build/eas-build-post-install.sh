#!/usr/bin/env bash
set -eox pipefail

echo "[EAS Hook] Applying patch-package patches..."
npx patch-package
echo "[EAS Hook] patch-package done."

# 패치 결과 확인
echo "[EAS Hook] Checking naver map build.gradle..."
grep -n "naver.jfrog.io" node_modules/@mj-studio/react-native-naver-map/android/build.gradle \
  && echo "[EAS Hook] ✅ Naver Maven URL found in build.gradle" \
  || echo "[EAS Hook] ❌ Naver Maven URL NOT found — patch may have failed"
