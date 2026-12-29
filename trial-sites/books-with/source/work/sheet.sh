#!/bin/zsh
# sheet.sh prefix cols width out
fs=(${1}-*.png); n=${#fs}; rows=$(( (n + $2 - 1) / $2 )); 
ffmpeg -y -loglevel error -pattern_type glob -i "${1}-*.png" -vf "scale=$3:-1,tile=${2}x${rows}:padding=6" -frames:v 1 $4
