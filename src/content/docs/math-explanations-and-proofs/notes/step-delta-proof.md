---
title: "單位步階函數的微分等於 Dirac delta"
description: "用測試函數與廣義函數的定義證明 u′(t) = δ(t)"
tags: ["Dirac delta", "單位步階函數", "廣義函數", "Laplace 轉換", "證明"]
aliases: ["狄拉克", "狄拉克函數", "delta", "函數", "脈衝函數", "單位脈衝", "步階函數", "階梯函數", "分佈", "拉普拉斯", "拉氏轉換", "系統動態"]
outline:
  - { page: 1, title: "要證明什麼與三個定義" }
  - { page: 2, title: "證明與數值檢查" }
  - { page: 3, title: "矩形極限與 Laplace 轉換" }
  - { page: 4, title: "結論" }
---

證明在廣義函數的意義下，

$$
\frac{d}{dt}u(t) = \delta(t)
$$

先定義測試函數、$\delta(t)$ 與廣義微分，再用分部積分完成證明。後面附上數值檢查、矩形極限的直觀說明，以及與 Laplace 轉換的關係。
