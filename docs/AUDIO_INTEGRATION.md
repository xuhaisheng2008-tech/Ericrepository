# 音乐播放器集成说明

## 已提交组件

`src/components/MongolAudioPlayer.tsx` 提供循环播放、播放/暂停、静音和音量调节。组件遵守浏览器自动播放限制：必须由用户点击启动。

## 接入现有地图

在 `src/App.tsx` 增加：

```tsx
import { MongolAudioPlayer } from './components/MongolAudioPlayer';
```

然后在主容器的 header 下方、地图主体上方插入：

```tsx
<MongolAudioPlayer />
```

## 音频资源

把原创、已获授权的 90 秒音乐文件放到：

`public/audio/under-the-eternal-blue-sky.mp3`

当前仓库尚未包含音频文件，因此播放器会在文件缺失时显示提示，不会假装播放成功。

## 重要部署说明

此仓库属于独立工作副本。它不会更新原站 mongols.vibeoholic.com；原站使用上游仓库的镜像名称、域名和集群部署配置。
