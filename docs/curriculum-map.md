# 课程映射与题库状态

## 课程包状态

当前只有 preschool-preparation-demo 学前听说预备包。其内容状态为 DEMO_NOT_SCHOOL_ALIGNED，未将 Cambridge Little Steps 或其他参考教材作为学校正式课程。

候选教材 ID：

- pep_2024_primary_3rd
- fltrp_2024_primary
- gd_gdshanghai_primary
- guangzhou_education_science_primary

以上只代表待核验档案。家长选中候选项不等于教材版本、ISBN、目录或学校采用情况已确认。

## 当前演示单元

| 顺序 | Lesson | 演示主题 | 新词数 | 题数 |
| --- | --- | --- | ---: | ---: |
| 1 | L1-U1-L01 | 我的迷你教室 | 5 | 8 |
| 2 | L1-U1-L02 | 身边的小伙伴 | 5 | 8 |
| 3 | L1-U1-L03 | 看一看，找一找 | 4 | 8 |
| 4 | L1-U1-L04 | 你好，我的朋友 | 5 | 8 |

题型包含听音选图、看图听词、配对、找不同、数数选择、分类、场景找物、故事理解、句型图片填空、首音辨识、动作指令和跟读确认。题目可点击作答，配对和分类有触屏可用的大图选项。照护词汇位于独立活动数据，不进入学校主线。

## 教材导入字段

正式课次需记录 textbookId、bookLevel、unitId、lessonId、sourcePage、出版社、版次和核验状态。当前演示题将教材定位保留为空，并设 needs_parent_verification 为 true。

## 导入门槛

家长提供课本封面、版权页及目录后，逐项核对教材名称、册别、主编、版次、ISBN、单元顺序和课次内容。目录提取经家长确认后再建立正式课程包。教材外照护词汇继续标记为拓展内容。
