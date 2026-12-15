#!/usr/bin/env bash
# Phase 3 e2e smoke: register -> term -> course -> task -> subtask -> exam -> study session -> notifications -> reports
set -e
BASE=http://localhost:8081/api
JAR=/tmp/termyar-jar.txt
rm -f "$JAR"
EMAIL="phase3-$(date +%s)@test.local"

jq() { node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{try{const o=JSON.parse(d);const p='$1'.split('.');let v=o;for(const k of p){v=v==null?v:v[k]}console.log(typeof v==='object'?JSON.stringify(v):v)}catch(e){console.log('PARSE_ERR:'+d.slice(0,200))}})"; }

echo "--- register"
REG=$(curl -s -c "$JAR" -H 'Content-Type: application/json' -d "{\"email\":\"$EMAIL\",\"password\":\"Passw0rd!123\",\"displayName\":\"Phase3 Tester\"}" $BASE/auth/register)
USERID=$(echo "$REG" | jq user.id); echo "userId=$USERID"

echo "--- login (get access token)"
LOGIN=$(curl -s -b "$JAR" -c "$JAR" -H 'Content-Type: application/json' -d "{\"email\":\"$EMAIL\",\"password\":\"Passw0rd!123\"}" $BASE/auth/login)
TOKEN=$(echo "$LOGIN" | jq accessToken)
AUTH="Authorization: Bearer $TOKEN"

echo "--- create term + activate"
TERM=$(curl -s -H "$AUTH" -H 'Content-Type: application/json' -d '{"title":"Term 1405-1","startDate":"2026-09-01","endDate":"2027-01-20"}' $BASE/terms)
TERMID=$(echo "$TERM" | jq term.id); echo "termId=$TERMID"
curl -s -o /dev/null -w "activateTerm=%{http_code}\n" -X POST -H "$AUTH" $BASE/terms/$TERMID/activate

echo "--- create course"
COURSE=$(curl -s -H "$AUTH" -H 'Content-Type: application/json' -d '{"name":"Database Systems","color":"#2F6F5E","unitCount":3,"teacherName":"Dr. Smith"}' $BASE/courses/term/$TERMID)
COURSEID=$(echo "$COURSE" | jq course.id); echo "courseId=$COURSEID"

echo "--- create task (due in 24h -> should trigger notification)"
DUE=$(node -e "console.log(new Date(Date.now()+24*3600e3).toISOString())")
TASK=$(curl -s -H "$AUTH" -H 'Content-Type: application/json' -d '{"title":"ER diagram homework","type":"assignment","priority":"high","dueDate":"'$DUE'"}' $BASE/tasks/course/$COURSEID)
TASKID=$(echo "$TASK" | jq task.id); echo "taskId=$TASKID"

echo "--- add subtask + toggle"
SUB=$(curl -s -H "$AUTH" -H 'Content-Type: application/json' -d '{"title":"Draw entities"}' $BASE/tasks/$TASKID/subtasks)
SUBID=$(echo "$SUB" | jq subtask.id)
curl -s -o /dev/null -w "toggleSubtask=%{http_code}\n" -X PATCH -H "$AUTH" -H 'Content-Type: application/json' -d '{"isDone":true}' $BASE/tasks/subtasks/$SUBID

echo "--- create exam (in 3 days) + readiness item"
EXDATE=$(node -e "console.log(new Date(Date.now()+3*24*3600e3).toISOString())")
EXAM=$(curl -s -H "$AUTH" -H 'Content-Type: application/json' -d '{"title":"Midterm 1","examDate":"'$EXDATE'"}' $BASE/exams/course/$COURSEID)
EXAMID=$(echo "$EXAM" | jq exam.id); echo "examId=$EXAMID"
curl -s -o /dev/null -w "addReadiness=%{http_code}\n" -H "$AUTH" -H 'Content-Type: application/json' -d '{"topic":"Normalization"}' $BASE/exams/$EXAMID/items

echo "--- study session (create planned, then mark done with 90 min)"
START=$(node -e "console.log(new Date(Date.now()-3600e3).toISOString())")
END=$(node -e "console.log(new Date().toISOString())")
SESS=$(curl -s -H "$AUTH" -H 'Content-Type: application/json' -d '{"courseId":"'$COURSEID'","plannedStart":"'$START'","plannedEnd":"'$END'"}' $BASE/study/sessions)
SESSID=$(echo "$SESS" | jq session.id); echo "sessionId=$SESSID"
curl -s -X PATCH -H "$AUTH" -H 'Content-Type: application/json' -d '{"status":"done","actualMinutes":90}' $BASE/study/sessions/$SESSID | head -c 200; echo

echo "--- notifications scan (run twice -> dedup check)"
curl -s -H "$AUTH" -X POST $BASE/notifications/scan; echo
curl -s -H "$AUTH" -X POST $BASE/notifications/scan; echo
curl -s -H "$AUTH" "$BASE/notifications" | head -c 500; echo

echo "--- reports overview"
curl -s -H "$AUTH" $BASE/reports/overview; echo

echo "--- cleanup user + cascade"
node -e "
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.user.delete({ where: { email: '$EMAIL' } }).then(() => { console.log('cleanup ok'); return p.\$disconnect(); }).catch(e => { console.error(e.message); process.exit(1); });
"
