#!/bin/bash
# Měření stability AI promptu

echo "📊 Měření stability testu case-001 (10 běhů)"
echo "============================================="

PASSED=0
FAILED=0

for i in {1..10}; do
  echo -n "[$i/10] Running... "

  if npm test case-001 > /dev/null 2>&1; then
    echo "✅ PASSED"
    ((PASSED++))
  else
    echo "❌ FAILED"
    ((FAILED++))
  fi
done

echo ""
echo "============================================="
echo "📊 Výsledky:"
echo "   ✅ Úspěšné: $PASSED/10 ($(($PASSED * 10))%)"
echo "   ❌ Selhání:  $FAILED/10 ($(($FAILED * 10))%)"
echo ""

if [ $PASSED -ge 8 ]; then
  echo "✅ Stabilita je DOBRÁ (≥80%)"
  exit 0
elif [ $PASSED -ge 6 ]; then
  echo "⚠️  Stabilita je STŘEDNÍ (60-79%)"
  exit 0
else
  echo "❌ Stabilita je ŠPATNÁ (<60%)"
  exit 1
fi
