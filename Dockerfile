### 개발용: 전체 소스 복사하고 빌드 포함 ###
FROM node:20 AS development

# 한국 시간대 설정
RUN apt-get update && apt-get install -y tzdata
ENV TZ=Asia/Seoul
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone

WORKDIR /shorts-maker

COPY package.json yarn.lock ./
RUN yarn install && yarn cache clean

COPY . .

EXPOSE 9090
CMD ["npm", "run", "start:dev"]

### 프로덕션용: dist만 사용 ###
FROM node:20 AS base

# 한국 시간대 설정
RUN apt-get update && apt-get install -y tzdata
ENV TZ=Asia/Seoul
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone

WORKDIR /shorts-maker

COPY package.json yarn.lock ./
RUN yarn install && yarn cache clean

COPY dist ./dist

EXPOSE 9090
CMD ["node", "dist/main.js"]