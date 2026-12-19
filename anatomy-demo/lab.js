(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const topics = [...$('topics').children];
  const canvas = $('scene');
  // 手机上竖划留给页面滚动，提示语跟着实际手势走。
  const hint = matchMedia('(pointer:coarse)').matches
    ? '左右滑动旋转　·　双指缩放　·　点选看讲解' : $('hint').textContent;
  const still = matchMedia('(prefers-reduced-motion:reduce)');

  // The node IDs are identical in the GLBs and anatomy_catalog.json.
  const lessons = {
    heart: ["心脏与冠脉", "心脏把血送到全身，心肌自己也要靠表面的冠状动脉供血。", "先跟着红色细枝走到心尖，再切开看，血在心脏里面怎么走？"],
    heart_mi: ["冠脉狭窄与心梗", "冠脉里的黄色斑块挤窄了血流通道。这个病例中，供血中断太久，下方一片心肌已经坏死。", "先找血管里的黄色窄口，再往下看那块暗红的凹陷。上游断了供，受损的却在下游。"],
    heart_lv: ["高血压与左室肥厚", "长期血压高，左心室要更用力才能把血打出去。这一例里肌肉向内增厚，留给血液的空间变小了。", "在同一个位置切开看。墙往里长，留给血液的房间就小了。"],
    liver: ["肝脏与胆道", "肝脏接收来自肠道的血，处理其中的营养物质，还会分泌胆汁。", "打开透视，找两条不同的路。一条把血送进来，一条把胆汁送出去。"],
    liver_fatty: ["重度脂肪肝", "脂肪在肝细胞里积得太多，这个模型里的肝脏变大、发黄，边缘也变得圆钝。", "沿着两边肝脏的下缘比一比，哪一边更厚、更圆？"],
    liver_cirrhosis: ["结节性肝硬化", "反复损伤留下的瘢痕把肝组织分隔成结节，血液流过肝脏的阻力也可能增加。", "转到侧面，看看原本平滑的表面，为什么变得一块一块？再透视看门静脉的粗细。"],
    kidney: ["肾脏与排尿通道", "肾脏过滤血液、形成尿液。尿液从一个个肾锥体尖端流入肾盏，再汇入肾盂。", "从外圈往里指，先找扇形的锥体，再顺着尖端找中间的漏斗。"],
    kidney_stone: ["鹿角形结石与积水", "结石沿着肾盂和肾盏向几处伸展，挡住尿液的去路。尿液积在上游，收集尿液的空间随之扩张。", "找中间那块分叉的石头，像不像给排水管浇了个模子？再比比两边漏斗有多宽。"],
    kidney_ckd: ["慢性肾萎缩", "一些慢性肾病会使肾组织逐渐减少。这里用缩小的轮廓、变薄的皮质和不平的表面示意。", "两边用同一把尺。先比大小，再从外面切进去，看外圈还剩多厚。"],
    lungs: ["肺叶与支气管", "气管分成左右两路，再分成许多细支。右肺有三叶，左肺有两叶。", "打开透视，顺着这棵倒过来的树，从树干追到最细的枝。"],
    lungs_copd: ["慢阻肺与肺大泡", "这个病例里，一些肺泡之间的隔壁受损，合成更大的气腔。肺看起来更鼓，能交换气体的表面积却减少了。", "看看肺尖这几个薄泡。很多小房间打通，房间大了，能用来交换气体的墙面却少了。"],
    lungs_pneumonia: ["大叶性肺炎实变", "右肺下叶的许多肺泡被炎性液体和细胞占据，原先含气的组织变得更密实。", "转到背面找深红色的下叶，想象一块海绵吸满了水，能装空气的地方就少了。"],
    knee: ["膝关节与半月板", "关节软骨让骨头表面平滑，半月板帮助分散承重时的压力。", "把膝盖上下拉开，找到两片弯弯的垫子，看看它们夹在哪两块骨头之间。"],
    knee_oa: ["软骨磨损与骨刺", "膝关节内侧的软骨局部磨穿，露出下面的骨面，关节边缘还长出了骨赘。", "把两边拉开一样远。顺着蓝白色的光滑表面走，找找哪儿露出了黄色骨面。"],
    knee_meniscus: ["半月板撕裂与积液", "内侧半月板出现一道从边缘向内的裂口，周围组织受到刺激，关节里可能出现积液。", "看内侧这片月牙，沿着边缘找一道红色缺口，再看看上方积液的位置。"],
    pancreas: ["胰腺与胆总管", "胰腺分泌帮助消化的胰液。胰管和胆总管在靠近十二指肠的地方相遇。", "透视后顺着两条管子找一找，看看它们最后通向哪里。"],
    pancreas_stone: ["胆石梗阻与胰腺炎", "这颗结石卡在两条管道汇合的出口附近，胰液排出受阻，胰腺发炎、肿胀。", "从黄石头往回看，一边是变粗的管道，一边是肿起来的胰头。"]
  };
  const course = {
    heart: ["heart", "heart_mi", "heart_lv"],
    liver: ["liver", "liver_fatty", "liver_cirrhosis"],
    kidney: ["kidney", "kidney_stone", "kidney_ckd"],
    lungs: ["lungs", "lungs_copd", "lungs_pneumonia"],
    knee: ["knee", "knee_oa", "knee_meniscus"],
    pancreas: ["pancreas", "pancreas_stone"]
  };
  const parts = {
    lv: ["左心室", "把含氧丰富的血送进主动脉，肌肉壁比右心室厚。", "先找最厚的这圈肌肉，它要把血送得最远。", "#ab443b"],
    rv: ["右心室", "把回到心脏的血送往肺里换气。", "跟着出口找一找，下一站就是肺。", "#b95349"],
    atrium_l: ["左心房", "从肺静脉接收含氧丰富的血，再交给左心室。", "从肺回来的血先在这里接站。", "#c26c63"],
    atrium_r: ["右心房", "接收从全身回流的血，送到右心室。", "上下两条回程路在这里碰头。", "#a65a55"],
    septum: ["室间隔", "分开左右心室，也参与收缩。左心室肥厚时，这道隔墙也可能变厚。", "比较两边的中间这堵墙，留给左心室的空间有什么变化？", "#d86750"],
    mitral: ["二尖瓣", "位于左心房和左心室之间，心室收缩时关闭，减少血液倒流。", "血进了左心室，这扇门就得关好。", "#ffdfb6"],
    tricuspid: ["三尖瓣", "位于右心房和右心室之间，帮助血液向前流。", "沿着右心房往下，就能找到这道单向门。", "#ffdaa3"],
    pulmonary_valve: ["肺动脉瓣", "位于右心室出口，防止血从肺动脉倒流。", "这是通往肺的出口，血过去后门会关上。", "#ffdfbf"],
    aortic_valve: ["主动脉瓣", "位于左心室出口，阻止已经泵出的血倒流回来。", "从左心室去全身，要先经过这道门。", "#ffdfb2"],
    papillary: ["乳头肌", "通过腱索牵住瓣叶，帮助瓣膜在心室收缩时保持位置。", "像拉住降落伞的绳子，固定住活动的瓣叶。", "#e07b65"],
    aorta: ["主动脉", "从左心室接过血，向全身分流。", "找到上方弯成拱形的大血管，再看看它分出几条路。", "#d4846e"],
    pulmonary: ["肺动脉", "把右心室泵出的血分送到两侧肺。", "沿着蓝色大弯走，血从这里去肺里补充氧气。", "#6688a3"],
    cava: ["上下腔静脉", "从身体上部和下部收集回流的血，送入右心房。", "上下两路都在右心房会合。", "#526b94"],
    pulmonary_veins: ["肺静脉", "把在肺里获得氧气的血送回左心房。", "把心脏转到背面，看从肺回来的入口。", "#d45959"],
    coronary: ["冠状动脉与前降支", "冠状动脉沿心脏表面分支，给心肌送氧。前降支沿两个心室之间的沟向下走。", "用手指沿着这条红线走到心尖，这就是心肌自己的供血线路。", "#dc412b"],
    cardiac_vein: ["心脏静脉", "收集流过心肌的血，送回心脏右侧。", "红色支路送进来，蓝色支路收回去。", "#566d90"],
    epicardial_fat: ["心外膜脂肪", "分布在心脏表面的沟里，包绕部分冠脉。健康心脏也有这些脂肪。", "沿血管外面的是一层软垫，斑块则长在血管壁里。", "#c38a68"],
    infarct: ["心梗坏死区", "这片心肌供血持续中断后受损坏死。模型用暗色凹陷标出范围。", "从这片暗色往上追，找到给这里供血的细枝。", "#692e32"],
    plaque: ["冠脉斑块", "斑块在血管壁内堆积，挤占血液流动的空间。斑块破裂后还可能形成血栓。", "我们在管壁上开了个观察窗，看黄色这块占了多少地方。", "#ffca55"],
    right_liver: ["肝右叶", "肝脏较大的一侧，位于人体右上腹。", "面对模型时，人的右侧在我们左手边。", "#af4938"],
    left_liver: ["肝左叶", "向身体左侧伸展，外缘逐渐变薄。", "从厚的一侧摸向薄的一侧，看看这片边缘。", "#b6503f"],
    caudate: ["尾状叶", "位于肝脏背面，紧邻下腔静脉。", "转到背面，在大静脉旁找这一小叶。", "#9f4035"],
    quadrate: ["方叶", "在肝脏下表面，紧靠胆囊。", "找到绿色胆囊，再看它旁边的肝组织。", "#a74337"],
    ligament: ["肝脏韧带", "这些膜状结构连接肝脏、膈肌和腹壁。镰状韧带是区分左右叶的表面标志。", "看这条浅色带，它给我们标出了左右叶的分界。", "#ebbf94"],
    portal: ["门静脉", "把来自肠道等处的血带到肝脏。肝内阻力增大时，这条通路的压力也可能升高。", "先看粗干，再看分支。肠道吸收的营养从这里送进肝脏。", "#7664ac"],
    hepatic_artery: ["肝动脉", "给肝脏送来含氧丰富的血。", "在较粗的门静脉旁，找一条更细的红色供血线。", "#f45036"],
    hepatic_vein: ["肝静脉与下腔静脉", "流过肝脏的血汇入肝静脉，经下腔静脉回到心脏。", "把方向倒过来看，小支汇成大干，血从这里离开肝脏。", "#527fa6"],
    bile_duct: ["胆管", "收集肝细胞分泌的胆汁，并把它送往胆囊或小肠。", "这条绿色通道里走的是胆汁。", "#adcd58"],
    gallbladder: ["胆囊", "暂时存放并浓缩肝脏产生的胆汁。", "把肝脏向上翻，下面这个绿色小袋就是储存的地方。", "#65813e"],
    capsule: ["肾被膜", "肾脏外面包着一层薄膜。", "把切面退回零，看看包在最外面的这一层。", "#af493b"],
    cortex: ["肾皮质", "肾脏的外圈，许多负责过滤血液的结构分布在这里。", "从外缘往里量一量，看看这圈组织有多厚。", "#d77451"],
    columns: ["肾柱", "皮质向内延伸，分隔相邻的肾锥体。", "两块锥体之间的浅色隔带，就是肾柱。", "#e59772"],
    pyramids: ["肾锥体", "位于肾脏深处，里面的集合管把尿液引向尖端。", "找几把向内收拢的小扇子，扇子的窄端指向收集尿液的地方。", "#a23b44"],
    papillae: ["肾乳头", "肾锥体的尖端，尿液从这里流进肾小盏。", "这些尖端像一个个小出水口。", "#eea668"],
    calyces: ["肾盏", "小盏接住尿液，再汇入更大的肾盏和肾盂。", "每个小杯子都对着一个出水口。", "#ffce8b"],
    pelvis: ["肾盂", "汇集来自肾盏的尿液，接着通向输尿管。", "看这个漏斗，出口受阻时，上面就可能被撑宽。", "#f5ce92"],
    ureter: ["输尿管", "把尿液从肾盂送到膀胱。", "从漏斗的窄口往下，找到这条长通道。", "#e8bc83"],
    renal_artery: ["肾动脉", "将血液送到肾脏，供肾组织使用和过滤。", "从肾门往里看，红色入口一进来就开始分支。", "#d44434"],
    renal_vein: ["肾静脉", "把经过肾脏的血送回大静脉。", "蓝色这条带走血，浅黄色那条带走尿液。", "#5a8eb6"],
    stone: ["鹿角形肾结石", "结石在肾盂中长大，分支沿着肾盏伸展，可能挡住尿液。", "沿着分叉数一数，一块石头同时占了几条支路？", "#fff3c5"],
    rul: ["右肺上叶", "位于右肺最上方，顶部就是肺尖。", "找右肺最高处，留意大泡常被画在哪儿。", "#e59691"],
    rml: ["右肺中叶", "夹在右肺上叶与下叶之间，正面更容易看到。", "右边多出的这一叶，左肺没有。", "#d9817a"],
    rll: ["右肺下叶", "靠近膈肌，向背面延伸。切换到肺炎病例，能看到这里出现了实变。", "先转到背面找下叶，再对照肺炎病例，看深色区域到哪里停下。", "#c56a67"],
    lul: ["左肺上叶", "靠近心脏的一边留有凹口，给心脏腾出空间。", "看里面这道弯，心脏就贴在旁边。", "#e8978b"],
    lll: ["左肺下叶", "左肺的后下部，和其他肺叶一起参与呼吸。", "转到背面，会发现下叶比正面看到的大。", "#cc7974"],
    bronchi: ["支气管树", "支气管一级级分叉，把空气送入各个肺段。", "选一条小路，看看能追到哪一片肺叶。", "#f3cb9e"],
    bronchial_rings: ["支气管软骨", "软骨支撑较大的支气管，帮助管腔保持开放。", "看看分叉处这些浅色支架，吸气呼气时都要留出通道。", "#f6e7c4"],
    trachea: ["气管与主支气管", "空气先通过共同的气管，再分到左右两肺。", "从树干往下走，第一个岔口就分了左右。", "#d69880"],
    rings: ["气管软骨环", "一排弧形软骨帮助气管保持通畅。", "像软管里面的一圈圈支撑，弯得动，也撑得住。", "#ffedcd"],
    lung_artery: ["肺动脉分支", "把来自右心室的血送往肺里。", "打开透视，找和气道一起走的蓝色分支。", "#4889b4"],
    lung_vein: ["肺静脉分支", "收集在肺里获得氧气的血，送回左心房。", "这些红色细支汇到一起，把血送回心脏。", "#d95248"],
    bullae: ["肺大泡", "相邻的肺泡壁受损后，局部形成较大的含气空间。", "看肺尖的半透明薄泡，想想里面原先有多少小隔间。", "#ecdad1"],
    femur: ["股骨下端", "大腿骨末端有两个圆隆的关节面，和胫骨共同承重。", "看看上面这两个圆头，弯腿时就在下面的关节面上滚动和滑动。", "#ead4ae"],
    tibia: ["胫骨上端", "小腿主要承重的骨头，上方的平台托住股骨。", "把关节拉开，看看半月板放在哪个平台上。", "#e5cba1"],
    fibula: ["腓骨", "小腿外侧较细的骨头，为韧带和肌肉提供附着点。", "找到这根细骨，就能认出膝盖的外侧。", "#ebd7b8"],
    patella: ["髌骨", "位于膝关节前面，帮助大腿肌肉更有效地伸直小腿。", "这就是坐着屈伸膝盖时，手能摸到的那块骨头。", "#f2debd"],
    cartilage: ["关节软骨", "覆盖关节面的光滑组织，帮助骨头在活动时顺畅滑动。", "沿蓝白色表面看一圈，比较哪里连续、哪里磨穿了。", "#a3d5db"],
    meniscus_medial: ["内侧半月板", "位于膝关节内侧，帮助分散压力。撕裂病例在这里有一道裂口。", "找到靠里这片弯月，沿着边缘慢慢走一圈。", "#6cb6bd"],
    meniscus_lateral: ["外侧半月板", "位于靠近腓骨的一侧，帮助股骨和胫骨贴合。", "先找到细长的腓骨，再看上面这片垫子。", "#7cc2cd"],
    acl: ["前交叉韧带", "限制胫骨相对股骨过度向前滑动。", "两条带子交叉着拉住关节，先看限制往前滑的这条。", "#f4e4bd"],
    pcl: ["后交叉韧带", "限制胫骨相对股骨过度向后滑动。", "从侧面看，另一条带子管的是往后滑。", "#e3cc9e"],
    collateral: ["侧副韧带", "分布在膝关节两边，限制过度侧向活动。", "看看两侧的固定带，帮膝盖稳住左右方向。", "#e6d3ac"],
    exposure: ["软骨磨穿露骨", "软骨局部磨穿，下面较硬的骨面露了出来。", "看黄色这块，和旁边平滑的软骨之间有一道台阶。", "#e6b25e"],
    osteophyte: ["关节边缘骨刺", "关节退变时，边缘可能长出突起的骨组织。", "顺着原来的圆弧走，找几处多出来的硬突起。", "#e4bd84"],
    tear: ["半月板裂口", "裂口从半月板边缘向内延伸，局部组织分开。", "把上下骨头拉开，看这道红色缺口切进了多深。", "#cf3c32"],
    effusion: ["关节积液", "受到刺激后，关节腔内的液体可能增多。这里用半透明区域标示。", "这片浅色区域标的是多出来的液体，下面才是裂口。", "#efa477"],
    pan_head: ["胰头", "位于胰腺较宽的一端，紧挨着十二指肠。", "沿着弯成字母 C 的肠管看，里面包住的就是胰头。", "#ecab73"],
    pan_neck: ["胰颈", "连接较宽的胰头和向侧方延伸的胰体。", "找到宽头和长身之间收窄的部分。", "#e2a06a"],
    pan_body: ["胰体", "位于胰腺中段，分泌的胰液进入胰管。", "从这里往两端走，一端到胰头，一端到胰尾。", "#eab073"],
    pan_tail: ["胰尾", "胰腺向脾脏方向伸出的末端。", "沿长轴找到最远端，再顺着胰管往回走。", "#e4a06e"],
    uncinate: ["钩突", "从胰头下方伸出的一小部分胰腺组织。", "转到下方，找胰头下面那段弯钩。", "#cf8556"],
    pan_duct: ["主胰管", "收集各处分泌的胰液，送往十二指肠。", "沿蓝色线从细到粗走，看看出口在哪里。", "#68b4c1"],
    common_duct: ["胆总管", "把胆汁送进十二指肠，末端靠近主胰管。", "沿绿色这条路往下找，两条路在哪里会合？", "#87af57"],
    duodenum: ["十二指肠", "接收从胃里来的食物，也接收胰液和胆汁。", "弯曲的肠管围着胰头，消化液就在这里和食物碰面。", "#d88970"],
    bile_stone: ["出口处胆石", "结石卡在胆总管末端附近，可能连带影响胰液排出。", "找这颗黄色石头，再往上看两条管道各变粗了多少。", "#f8c445"]
  };

  let topic = 'heart', current = 'heart_mi', preferCompare = true, compare = true, xray = false;
  let engine, booting = false, revision = 0, renderedTopic = '';
  let lastCase = current;
  const pressed = (button, on) => button.setAttribute('aria-pressed', String(on));
  function button(label, action, on) {
    const b = document.createElement('button');
    b.textContent = label;
    b.onclick = action;
    pressed(b, on);
    return b;
  }
  function explain([title, why, line], scope = '') {
    const context = compare ? '正常结构与病例对照' : current === topic ? '正常结构' : '模拟病例';
    $('scope').textContent = [lessons[topic][0], scope || context].join(' · ');
    $('hint').textContent = hint;
    $('name').textContent = title;
    $('why').textContent = why;
    $('line').textContent = '“' + line + '”';
  }
  function setXray(on) {
    xray = on;
    pressed($('xray'), on);
    engine?.redraw();
  }
  function sliders() {
    for (const [id, output] of [['cut', 'depth'], ['spread', 'distance']]) {
      const input = $(id);
      $(output).value = input.value + '%';
      input.style.setProperty('--pct', input.value + '%');
    }
    engine?.redraw();
  }
  function reset(glide = false) {
    $('cut').value = current === 'heart_lv' ? 49 : topic === 'kidney' ? 43 : 0;
    $('spread').value = current === 'knee_meniscus' ? 83 : topic === 'knee' ? 28 : 0;
    setXray(topic === 'pancreas' && current !== topic);
    sliders();
    engine?.reset(glide);
    explain(lessons[current]);
  }
  function selectTopic(id) {
    topic = id;
    const tooth = id === 'ortho';
    topics.forEach(b => pressed(b, b.dataset.topic === id));
    $('viewer').hidden = tooth;
    $('ortho').hidden = $('p0').hidden = !tooth;
    if (tooth) {
      ++revision;
      engine?.clear();
      window.__m3?.wake();
      return;
    }
    window.__m3?.sleep?.();
    const [normal, first] = course[id];
    current = lastCase = first || normal;
    compare = !!first && preferCompare;
    reset();
    display();
  }
  function selectCase(id) {
    current = id;
    if (id === topic) {
      compare = false;
    } else {
      lastCase = id;
      compare = preferCompare;
    }
    reset();
    display();
  }
  function display() {
    const version = ++revision;
    const list = course[topic];
    const ids = compare ? [topic, current] : [current];
    if (renderedTopic !== topic) {
      renderedTopic = topic;
      $('cases').replaceChildren();
      for (const id of list) {
        const label = id === topic ? '正常结构' : lessons[id][0];
        const b = button(label, () => selectCase(id), id === current);
        b.dataset.caseId = id;
        $('cases').append(b);
      }
    } else {
      for (const b of $('cases').children) pressed(b, b.dataset.caseId === current);
    }
    $('compare').hidden = list.length < 2;
    pressed($('compare'), compare);
    $('viewport').classList.toggle('split', compare);
    $('captions').replaceChildren(...ids.map(id => {
      const caption = document.createElement('span');
      caption.textContent = id === topic ? '健康 · ' + lessons[id][0] : lessons[id][0];
      if (id === topic) caption.className = 'healthy';
      return caption;
    }));
    canvas.setAttribute('aria-label', $('captions').innerText + '。拖动或按方向键旋转，滚轮、双指或加减键缩放，点击结构看讲解。');
    explain(lessons[current]);
    // 两个模型都在手上时（例如切换同屏对照）直接换画面，不闪加载幕。
    if (!engine?.holds(ids)) {
      $('parts').replaceChildren();
      $('viewport').classList.add('veiled');
      $('loading').hidden = false;
      $('retry').hidden = $('bar').hidden = true;
      $('message').textContent = '正在打开' + lessons[current][0] + '…';
    }
    if (!engine) return boot();
    engine.load(ids, version, share => {
      if (revision !== version) return;
      $('bar').hidden = false;
      $('bar').style.setProperty('--pct', Math.round(share * 100) + '%');
    }).catch(error => {
      if (revision !== version) return;
      console.error('三维课件加载失败', error);
      fail('模型未能打开。请检查网络或本地模型文件，也可以先试口腔正畸。');
    });
  }
  const topicPartIds = {
    heart: ['lv','rv','atrium_l','atrium_r','septum','mitral','tricuspid','aortic_valve','pulmonary_valve','papillary','aorta','pulmonary','cava','pulmonary_veins','coronary','cardiac_vein','epicardial_fat','plaque','infarct'],
    liver: ['right_liver','left_liver','caudate','quadrate','ligament','portal','hepatic_artery','hepatic_vein','bile_duct','gallbladder'],
    kidney: ['capsule','cortex','columns','pyramids','papillae','calyces','pelvis','ureter','renal_artery','renal_vein','stone'],
    lungs: ['rul','rml','rll','lul','lll','trachea','rings','bronchi','bronchial_rings','lung_artery','lung_vein','bullae'],
    knee: ['femur','tibia','fibula','patella','cartilage','meniscus_medial','meniscus_lateral','acl','pcl','collateral','exposure','osteophyte','tear','effusion'],
    pancreas: ['pan_head','pan_neck','pan_body','pan_tail','uncinate','pan_duct','common_duct','duodenum','bile_stone']
  };
  function renderOfflineParts() {
    const keys = topicPartIds[topic] || [];
    const box = $('parts');
    box.replaceChildren();
    keys.forEach(k => {
      if (!parts[k]) return;
      const b = button(parts[k][0], () => {
        for (const c of box.children) pressed(c, c === b);
        explain(parts[k], '离线结构讲解');
      }, false);
      box.append(b);
    });
  }
  function fail(message) {
    $('loading').hidden = false;
    $('bar').hidden = true;
    $('message').textContent = message;
    $('retry').hidden = false;
    if (!$('parts').children.length) renderOfflineParts();
  }
  for (const b of topics) b.onclick = () => selectTopic(b.dataset.topic);
  $('retry').onclick = display;
  $('compare').onclick = () => {
    preferCompare = !compare;
    compare = preferCompare;
    if (compare && current !== lastCase) {
      current = lastCase;
      reset();
    }
    display();
  };
  $('cut').oninput = $('spread').oninput = sliders;
  $('xray').onclick = () => setXray(!xray);
  $('reset').onclick = () => reset(true);

  function addScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => { script.remove(); resolve(); };
      script.onerror = () => { script.remove(); reject(new Error('无法读取 ' + src)); };
      document.head.append(script);
    });
  }
  function unlessAborted(promise, signal) {
    return new Promise((resolve, reject) => {
      const stop = () => reject(new DOMException('已切换到其他课程', 'AbortError'));
      promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', stop));
      if (signal.aborted) stop();
      else signal.addEventListener('abort', stop, { once: true });
    });
  }

  // file:// 下不能 fetch，模型改由脚本送来。脚本一旦发出就撤不回，移除标签后它照样执行，
  // 所以在途脚本按名字共用，数据到手立刻从全局取走。中途切走也不会留下几 MB 的残余。
  const arriving = new Map();
  function localModel(id) {
    if (!arriving.has(id)) {
      arriving.set(id, addScript('./models-js/' + id + '.js').then(() => {
        const store = window.__GLB_B64__, text = store?.[id];
        if (store) delete store[id];
        if (!text) throw new Error('模型文件内容为空 ' + id);
        return text;
      }).finally(() => arriving.delete(id)));
    }
    return arriving.get(id);
  }
  function decode(text) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(text).buffer;
    const binary = atob(text), bytes = new Uint8Array(binary.length);
    for (let i = 0; i < bytes.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes.buffer;
  }
  async function readModel(id, signal, progress) {
    if (location.protocol === 'file:') return decode(await unlessAborted(localModel(id), signal));
    const resp = await fetch('./models/' + id + '.glb', { signal });
    if (!resp.ok) throw new Error('HTTP ' + resp.status + ' loading ' + id);
    // 传输经过压缩时长度对不上实际字节，这时不报进度。
    const total = resp.headers.get('content-encoding') ? 0 : Number(resp.headers.get('content-length'));
    if (!total || !resp.body) return resp.arrayBuffer();
    const bytes = new Uint8Array(total), reader = resp.body.getReader();
    for (let at = 0; ;) {
      const { done, value } = await reader.read();
      if (done) {
        if (at !== total) throw new Error('模型下载不完整 ' + id);
        return bytes.buffer;
      }
      bytes.set(value, at);
      at += value.length;
      progress(id, at / total);
    }
  }

  // 课程按钮先可用，三维引擎随后到。引擎没拿到时，点重试或任意器官都会再试一次。
  async function boot() {
    if (booting) return;
    booting = true;
    try {
      if (!window.__THREE_BUNDLE__) await addScript('./vendor/three.bundle.js');
      if (!window.__THREE_BUNDLE__) throw new Error('三维引擎内容为空');
    } catch (error) {
      console.error('三维引擎加载失败', error);
      fail('三维引擎未能打开。请检查网络或本地 vendor 文件夹，也可以先试口腔正畸。');
      return;
    } finally {
      booting = false;
    }
    try {
      const options = { alpha: true, antialias: true, stencil: true, powerPreference: 'low-power' };
      const context = canvas.getContext('webgl2', options) || canvas.getContext('webgl', options);
      if (!context) throw new Error('WebGL unavailable');
      const deps = window.__THREE_BUNDLE__;
      engine = createEngine(deps.T, deps.OrbitControls, deps.GLTFLoader, deps.MeshoptDecoder, deps.RoomEnvironment, context);
    } catch (error) {
      console.warn('3D WebGL 初始化降级：', error);
      $('notice').textContent = '当前环境未启用 WebGL 硬件加速，请换用支持 WebGL 的浏览器打开。正畸课可直接体验。';
      $('notice').hidden = false;
      for (const b of topics) b.disabled = b.dataset.topic !== 'ortho';
      selectTopic('ortho');
      return;
    }
    if (topic !== 'ortho') { engine.reset(); display(); }
  }

  function createEngine(T, OrbitControls, GLTFLoader, MeshoptDecoder, RoomEnvironment, context) {
    // The glTF loader decodes the sRGB albedo and preserves linear data maps.
    T.ColorManagement.legacyMode = false;
    const renderer = new T.WebGLRenderer({canvas, context, alpha:true});
    renderer.localClippingEnabled = true;
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = .84;
    renderer.setClearColor(0, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    if (location.protocol === 'file:') loader.setCrossOrigin(undefined);
    function makeEnvironment() {
      const room = new RoomEnvironment();
      const pmrem = new T.PMREMGenerator(renderer);
      const target = pmrem.fromScene(room, 0.04);
      pmrem.dispose();
      room.dispose();
      return target;
    }
    let environment = makeEnvironment();

    const camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 80);
    camera.position.set(0, 0, 20);
    const orbit = new OrbitControls(camera, canvas);
    orbit.enablePan = false;
    orbit.minZoom = 1;
    orbit.maxZoom = 5;
    orbit.rotateSpeed = 0.72;
    orbit.dampingFactor = 0.16;
    orbit.enableDamping = !still.matches;
    still.addEventListener?.('change', () => { orbit.enableDamping = !still.matches; });
    // 单指竖划滚动页面，横划转模型；双指同时转动和缩放。
    canvas.style.touchAction = 'pan-y';
    orbit.touches.TWO = T.TOUCH.DOLLY_ROTATE;
    // Each pair shares a camera, scale and anatomical cut plane. Positive Z is anterior.
    const views = {
      heart:[.57,.13,1], heart_lv:[.04,.04,1], liver:[-.12,.22,1], kidney:[.06,.04,1],
      lungs:[-.1,.15,1], lungs_pneumonia:[-1,.12,-.72], knee:[-.16,.13,1],
      knee_meniscus:[-.24,1.28,1], pancreas:[-.11,.09,1]
    };
    const pool = new Map();
    let shown = [], selected = null, visible = false, frame = 0, lost = false;
    let dirty = false, queue = Promise.resolve();
    // 画面值追着控件走，点选结构或重置时能看清剖面怎样移动。
    let depth = 0, spread = 0, clock = 0, flight = null, hovered = null;
    const ray = new T.Raycaster();
    const shell = /^(lv|rv|atrium_[lr]|septum|right_liver|left_liver|caudate|quadrate|ligament|capsule|cortex|columns|rul|rml|rll|lul|lll|femur|patella|tibia|fibula|pan_head|pan_neck|pan_body|pan_tail|uncinate|duodenum)$/;
    const inside = /^(papillary|mitral|tricuspid|aortic_valve|pulmonary_valve|septum|portal|hepatic_artery|hepatic_vein|gallbladder|bile_duct|pyramids|papillae|calyces|pelvis|stone|bronchi|bronchial_rings|lung_artery|lung_vein|acl|pcl|pan_duct|common_duct|bile_stone)$/;
    const mineral = /^(femur|tibia|patella|fibula|stone|bile_stone|osteophyte|exposure)$/;
    const cartilage = /^(cartilage|meniscus_medial|meniscus_lateral|rings|bronchial_rings)$/;
    const capParts = /^(lv|rv|septum|atrium_l|atrium_r|pyramids|columns|cortex|femur|tibia|patella|fibula)$/;
    const capGeometry = new T.PlaneGeometry(18,18);
    const uv = capGeometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i)*12, uv.getY(i)*12);

    function physical(src, part, id) {
      const bone = mineral.test(part), pearl = cartilage.test(part);
      const dry = part === 'infarct' || (id === 'lungs_pneumonia' && part === 'rll') ||
        (id === 'liver_cirrhosis' && shell.test(part));
      const mat = new T.MeshPhysicalMaterial({
        color: src.color, map: src.map, normalMap: src.normalMap, normalScale: src.normalScale,
        roughnessMap: src.roughnessMap, aoMap: src.aoMap, aoMapIntensity: src.aoMapIntensity,
        vertexColors: src.vertexColors, metalness: 0, side: T.DoubleSide,
        roughness: bone ? .62 : pearl ? .73 : dry ? 1.45 : 1,
        clearcoat: bone ? .04 : pearl ? .55 : dry ? .09 : .42,
        clearcoatRoughness: pearl ? .16 : dry ? .44 : .2,
        sheen: bone ? 0 : .25, sheenColor: 0x804d43, envMapIntensity: bone ? .46 : .75
      });
      // The roughness image is linear. Keep minerals matte even at the low end of its range.
      if (bone) mat.onBeforeCompile = shader => {
        shader.fragmentShader = shader.fragmentShader.replace('#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\nroughnessFactor = 0.48 + 0.42 * roughnessFactor;');
      };
      return mat;
    }

    // Count back/front intersections on the GPU. Only solid tissue is filled, leaving
    // the chambers open. The cap borrows the actual mesh pigments and tissue maps.
    function tally(side, plane) {
      const op = side === T.BackSide ? T.IncrementWrapStencilOp : T.DecrementWrapStencilOp;
      return new T.MeshBasicMaterial({
        side, colorWrite:false, depthWrite:false, depthTest:false, clippingPlanes:[plane],
        stencilWrite:true, stencilFunc:T.AlwaysStencilFunc, stencilFail:op, stencilZFail:op, stencilZPass:op
      });
    }
    const fillInside = {
      stencilWrite:true, stencilFunc:T.NotEqualStencilFunc, stencilRef:0,
      stencilFail:T.ReplaceStencilOp, stencilZFail:T.ReplaceStencilOp, stencilZPass:T.ReplaceStencilOp
    };
    function section(scene, mesh, plane, order) {
      if (!context.getContextAttributes()?.stencil || !capParts.test(mesh.name)) return null;
      const group = new T.Group();
      group.visible = false;
      for (const side of [T.BackSide, T.FrontSide]) {
        const mask = new T.Mesh(mesh.geometry, tally(side, plane));
        mask.renderOrder = order;
        group.add(mask);
      }
      const attr = mesh.geometry.attributes.color;
      const pigment = new T.Color(0.75, 0.35, 0.32), sample = new T.Color();
      if (attr && attr.count > 0) {
        pigment.setRGB(0, 0, 0);
        for (let i=0; i<attr.count; i++) pigment.add(sample.fromBufferAttribute(attr,i));
        pigment.multiplyScalar(1.09/attr.count);
      }
      const mat = new T.MeshStandardMaterial({
        color:pigment, map:mesh.material.map, roughnessMap:mesh.material.roughnessMap,
        normalMap:mesh.material.normalMap, side:T.DoubleSide, roughness:1.2, metalness:0, ...fillInside,
        polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-1
      });
      const cap = new T.Mesh(capGeometry,mat);
      cap.renderOrder = order+1;
      cap.onAfterRender = r => r.clearStencil();
      group.add(cap);
      scene.add(group);
      return {group, cap};
    }

    function offset(part, center, pos, span) {
      const v = pos.clone().sub(center).normalize().multiplyScalar(.17);
      // Structures that meet along a seam travel as one. Sleeves separate in depth.
      if (/^(lv|infarct)$/.test(part)) v.set(.22,-.08,.07);
      if (/^(rv|coronary|cardiac_vein|plaque|epicardial_fat)$/.test(part)) v.set(-.17,-.09,.27);
      if (part === 'septum') v.set(.02,-.09,-.04);
      if (part === 'right_liver') v.set(-.32,.08,.16);
      if (part === 'left_liver') v.set(.34,.06,.16);
      if (part === 'ligament') v.set(.03,.25,.22);
      if (/^(caudate|quadrate)$/.test(part)) v.set(part==='caudate'?-.14:.14,-.24,-.14);
      if (part === 'capsule') v.set(.4,.07,.22);
      if (part === 'cortex') v.set(.23,.05,.09);
      if (part === 'columns') v.set(.09,.02,.01);
      if (part === 'pyramids' || part === 'papillae') v.set(-.06,0,0);
      if (/^(calyces|pelvis|stone|ureter)$/.test(part)) v.set(-.31,0,.1);
      if (/^(renal_artery|renal_vein)$/.test(part)) v.set(-.24,.16,part==='renal_vein'?.32:-.32);
      if (/^(portal|hepatic_artery|bile_duct|hepatic_vein|gallbladder)$/.test(part))
        v.set(0,0,({portal:0,hepatic_artery:.16,bile_duct:.3,gallbladder:.3,hepatic_vein:-.24})[part]);
      if (/^[rl][uml]l$/.test(part)) v.set(Math.sign(pos.x-center.x)*.24,part[1]==='u'?.21:part[1]==='m'?0:-.23,.09);
      if (part==='bullae') v.set(0,.28,.14);
      if (/^(trachea|rings|bronchi|bronchial_rings)$/.test(part)) v.set(0,.02,-.04);
      if (/^(femur|exposure)$/.test(part)) v.set(0,.38,-.1);
      if (part==='osteophyte') v.set(0, pos.y > center.y - 5 ? .24 : -.18, .06);
      if (part==='cartilage') v.set(0,.26,-.05);
      if (/^(tibia|fibula)$/.test(part)) v.set(0,-.23,0);
      if (part==='patella') v.set(.38,.24,.23);
      if (/^(meniscus_medial|tear)$/.test(part)) v.set(-.15,0,.13);
      if (part==='meniscus_lateral') v.set(.14,0,.13);
      if (/^(acl|pcl|collateral)$/.test(part)) v.set(0,.03,-.2);
      if (/^(common_duct|bile_stone|pan_duct)$/.test(part)) v.set(0,0,.24);
      if (part.startsWith('pan_') && part!=='pan_duct') v.z = -.08;
      return v.clampLength(0,.46).multiplyScalar(span);
    }

    function build(id, root) {
      const scene = new T.Scene();
      scene.environment = environment.texture;
      const key = new T.DirectionalLight(0xffeadc, 1.13);
      const rim = new T.DirectionalLight(0xc4dfff, .95);
      const fill = new T.DirectionalLight(0xffeee8, .53);
      key.position.set(-4,6,6);
      rim.position.set(4,3,-4);
      fill.position.set(3,-3,4);
      scene.add(root,key,rim,fill,new T.HemisphereLight(0xfff8f2,0xa99ca0,.76));
      // The outline pass renders layer 1. Lights stay in both, so the light state never flips.
      scene.children.forEach(o => { if (o.isLight) o.layers.enable(1); });
      const box = new T.Box3().setFromObject(root);
      const center = box.getCenter(new T.Vector3());
      const span = Math.max(...box.getSize(new T.Vector3()).toArray());
      const entries = [], originals = new Set();
      const plane = new T.Plane(new T.Vector3(0,0,-1),20);
      const detailPlane = plane.clone();
      for (const node of root.children) {
        const part = node.name, info = parts[part];
        if (!info) throw new Error('没有对应的结构讲解 ' + part);
        const pos = new T.Box3().setFromObject(node).getCenter(new T.Vector3());
        const shift = offset(part,center,pos,span);
        node.traverse(mesh => {
          if (!mesh.isMesh) return;
          originals.add(mesh.material);
          const mat = mesh.material = physical(mesh.material,part,id);
          // In a renal section, leave the branching stone and the ureter in relief.
          mat.clippingPlanes = [part === 'stone' || part === 'ureter' ? detailPlane : plane];
          const cut = section(scene,mesh,plane,2+entries.length*2);
          entries.push({mesh,node,part,info,base:node.position.clone(),shift,cut,
            outer:shell.test(part), light:1, tint:mat.color.clone(), coat:mat.clearcoat,
            env:mat.envMapIntensity, capTint:cut?.cap.material.color.clone()});
        });
      }
      originals.forEach(m=>m.dispose());
      return {id,root,scene,entries,box,plane,detailPlane};
    }

    function dispose(model) {
      const textures = new Set();
      for (const {mesh,cut} of model.entries) {
        if (cut) cut.group.children.forEach(child=>child.material.dispose());
        for (const value of Object.values(mesh.material)) if (value?.isTexture) textures.add(value);
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      for (const t of textures) {
        t.dispose();
        t.image?.close?.();
      }
      model.scene.clear();
    }
    // 解析完才发现用户已切走：位图不等垃圾回收，当场释放。
    function discard(root) {
      root.traverse(mesh => {
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        for (const value of Object.values(mesh.material)) if (value?.isTexture) value.image?.close?.();
        mesh.material.dispose();
      });
    }
    function retain(ids) {
      for (const [id, model] of pool) {
        if (ids.includes(id)) continue;
        pool.delete(id);
        dispose(model);
      }
    }
    let loadCtrl = null;
    function clear() {
      loadCtrl?.abort();
      loadCtrl = null;
      shown = [];
      selected = flight = null;
      probe(null);
      $('parts').replaceChildren();
      retain([]);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    }

    // Downloads run together, parsing stays serial. A tab switch cancels both at once.
    function load(ids, version, progress) {
      loadCtrl?.abort();
      const { signal } = loadCtrl = new AbortController();
      const stale = () => version !== revision || signal.aborted;
      shown = [];
      selected = null;
      probe(null);
      // Keep the healthy organ around so toggling the comparison is instant.
      retain([...ids, topic]);
      const missing = ids.filter(id => !pool.has(id)), shares = new Map(missing.map(id => [id, 0]));
      const files = new Map(missing.map(id => [id, readModel(id, signal, (id, share) => {
        shares.set(id, share);
        progress([...shares.values()].reduce((a, b) => a + b) / shares.size);
      })]));
      files.forEach(file => file.catch(() => {}));
      queue = queue.catch(() => {}).then(async () => {
        for (const id of ids) {
          if (stale()) return;
          if (pool.has(id)) continue;
          const file = files.get(id) || readModel(id, signal, () => {});
          files.delete(id);
          const buffer = await file;
          if (stale()) return;
          const gltf = await loader.parseAsync(buffer, './models/');
          if (stale()) return discard(gltf.scene);
          pool.set(id, build(id, gltf.scene));
        }
        if (stale()) return;
        shown = ids.map(id => pool.get(id));
        // Keep one origin and scale, even when the diseased organ has changed size.
        const bounds = new T.Box3();
        shown.forEach(m => bounds.union(m.box));
        const center = bounds.getCenter(new T.Vector3());
        for (const model of shown) {
          model.root.position.copy(center).negate();
          model.halfDepth = (bounds.max.z - bounds.min.z) / 2;
          model.excursion = Math.max(...model.entries.map(e=>Math.abs(e.shift.z)));
          for (const entry of model.entries) entry.light = 1;
        }
        depth = $('cut').valueAsNumber / 100;
        spread = $('spread').valueAsNumber / 100;
        legend();
        redraw();
      });
      return queue;
    }

    function legend() {
      const group = $('parts');
      group.replaceChildren(button('整幅讲解', () => choose(null), !selected));
      const known = new Set();
      // Put the small, easily missed findings within reach before the full anatomy list.
      const findings = ['plaque','infarct','stone','bullae','tear','exposure','osteophyte','bile_stone','effusion'];
      const rank = entry => findings.includes(entry.part) ? findings.indexOf(entry.part) : findings.length;
      const entries = shown.flatMap(model => model.entries).sort((a,b) => rank(a)-rank(b));
      for (const entry of entries) {
        const {part, info} = entry;
        if (known.has(part)) continue;
        known.add(part);
        const b = button(info[0], () => {
          // Preserve a useful section for structures already visible in it.
          if (inside.test(part)) {
            if (!$('cut').valueAsNumber || $('cut').valueAsNumber > 55) {
              $('cut').value = 0;
              setXray(true);
            }
          } else {
            if (entry.outer && xray) setXray(false);
            if (part !== 'cortex' && part !== 'columns') $('cut').value = 0;
          }
          sliders();
          choose(entry);
        }, false);
        b.dataset.part = part;
        if (findings.includes(part)) b.className = 'finding';
        group.append(b);
      }
    }
    function choose(entry, side) {
      selected = entry?.part || null;
      for (const b of $('parts').children) pressed(b, (b.dataset.part || null) === selected);
      const scope = side && compare ? (side === topic ? '左 · 健康' : '右 · 病变') : '';
      explain(entry ? entry.info : lessons[current], scope);
      if (entry) $('hint').textContent = [scope, entry.info[0], '点空白回到整幅'].filter(Boolean).join('　·　');
      redraw();
    }
    function settleOrbit() {
      // Drop leftover inertia, otherwise it keeps pushing after the camera has been placed.
      const damping = orbit.enableDamping, placed = camera.position.clone();
      orbit.enableDamping = false;
      orbit.update();
      camera.position.copy(placed);
      orbit.update();
      orbit.enableDamping = damping;
    }
    function resetView(glide) {
      const home = new T.Vector3().fromArray(views[current] || views[topic]).setLength(20);
      orbit.target.set(0,0,0);
      settleOrbit();
      flight = glide && !still.matches ? new T.Spherical().setFromVector3(home) : null;
      if (!flight) {
        camera.position.copy(home);
        camera.zoom = 1;
        settleOrbit();
      }
      choose(null);
    }
    // 返回 true 表示还在路上。
    function fly(step) {
      const now = new T.Spherical().setFromVector3(camera.position);
      const turn = Math.atan2(Math.sin(flight.theta-now.theta), Math.cos(flight.theta-now.theta));
      const tilt = flight.phi - now.phi, zoom = 1 - camera.zoom;
      const landed = Math.abs(turn) + Math.abs(tilt) + Math.abs(zoom) < .004;
      const k = landed ? 1 : step;
      now.theta += turn*k;
      now.phi += tilt*k;
      camera.zoom += zoom*k;
      camera.position.setFromSpherical(now);
      camera.lookAt(orbit.target);
      if (landed) { flight = null; settleOrbit(); }
      return !landed;
    }
    function redraw() {
      dirty = true;
      if (frame || !visible || document.hidden || !shown.length || lost) return;
      frame = requestAnimationFrame(draw);
    }
    function draw(now) {
      frame = 0;
      if (!dirty || !visible || document.hidden || !shown.length || lost) return;
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (!width || !height) return;
      dirty = false;
      const gap = now - clock;
      clock = now;
      const step = tau => still.matches ? 1 : 1 - Math.exp(-(gap > 90 ? 16 : gap) / tau);
      let moving = false;
      const chase = (from, to, tau, close) => {
        if (Math.abs(to - from) < close) return to;
        moving = true;
        return from + (to - from) * step(tau);
      };
      spread = chase(spread, $('spread').valueAsNumber / 100, 60, .002);
      depth = chase(depth, $('cut').valueAsNumber / 100, 60, .002);
      if (flight) moving = fly(step(95)) || moving;
      else orbit.update();
      const size = renderer.getSize(new T.Vector2());
      if (size.x !== width || size.y !== height) renderer.setSize(width, height, false);
      const w = width / shown.length;
      camera.updateMatrixWorld();
      const right = new T.Vector3().setFromMatrixColumn(camera.matrixWorld,0);
      const up = new T.Vector3().setFromMatrixColumn(camera.matrixWorld,1);
      let halfW = 0, halfH = 0;
      const delta = new T.Vector3();
      for (const model of shown) {
        const {plane,halfDepth} = model;
        // 选中的结构保持本色，其余轻轻压暗，另一侧没有它时压得更少，留作参照。
        // 坏死区靠周围的亮肌肉才显得暗，这时全都不压，只靠金边指认。
        const rest = selected === 'infarct' ? 1 : model.entries.some(e => e.part === selected) ? .4 : .62;
        // Cut from anterior to posterior. Both halves stay registered as the camera rotates.
        const end = halfDepth + spread*model.excursion;
        plane.constant = depth ? end*(1-1.93*depth) : 20;
        model.detailPlane.constant = plane.constant + .17 * Math.max(0,1-Math.abs(depth-.43)*5);
        for (const e of model.entries) {
          const m = e.mesh.material;
          const active = e.part === selected;
          const ghost = xray && e.outer;
          const alpha = ghost ? (active ? .44 : .24) :
            e.part==='effusion' ? .18 : e.part==='bullae' ? .57 :
            (e.part==='patella' && spread > 0) ? Math.max(.18,1-spread*1.6) : 1;
          if (m.transparent !== (alpha < 1)) {
            m.transparent = alpha < 1;
            m.depthWrite = !m.transparent;
            m.needsUpdate = true;
          }
          m.opacity = alpha;
          const light = e.light = chase(e.light, !selected || active ? 1 : rest, 70, .01);
          m.color.copy(e.tint).multiplyScalar(light);
          m.envMapIntensity = e.env * light;
          m.specularIntensity = light;
          m.clearcoat = e.coat * Math.max(.1, light);
          m.emissive.setScalar(hovered?.part === e.part && !active ? .05 : 0);
          e.node.position.copy(e.base).addScaledVector(e.shift,spread);
          delta.copy(e.node.position).add(model.root.position);
          if (e.cut) {
            const {group,cap} = e.cut;
            group.visible = depth > 0 && !m.transparent;
            if (group.visible) {
              group.children[0].position.copy(delta);
              group.children[1].position.copy(delta);
              cap.position.z = plane.constant;
              cap.material.color.copy(e.capTint).multiplyScalar(light);
              cap.material.envMapIntensity = light;
              cap.material.emissive.copy(m.emissive);
            }
          }
          // Project the actual outlines instead of fitting a large diagonal box.
          // One scale for both models preserves pathological shrinkage and enlargement.
          const v = e.mesh.geometry.attributes.position;
          const dx = right.dot(delta), dy = up.dot(delta);
          for (let n=0; n<v.count; n+=3) {
            const x=v.getX(n), y=v.getY(n), z=v.getZ(n);
            halfW=Math.max(halfW,Math.abs(dx+x*right.x+y*right.y+z*right.z));
            halfH=Math.max(halfH,Math.abs(dy+x*up.x+y*up.y+z*up.z));
          }
        }
      }
      const units = Math.max(2*halfW/(w*.91),2*halfH/Math.max(80,height-82));
      camera.right = w*units/2;
      camera.left = -camera.right;
      camera.top = height*units/2;
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      if (!warm) warmUp(width, height);
      renderer.setScissorTest(true);
      shown.forEach((model,i) => {
        renderer.setViewport(i*w,0,w,height);
        renderer.setScissor(i*w,0,w,height);
        renderer.render(model.scene,camera);
      });
      renderer.setScissorTest(false);
      if (selected) outline(width, height, selected);
      $('loading').hidden = true;
      $('viewport').classList.remove('veiled');
      if (moving) redraw();
    }

    // 给选中的结构描一道金色细边，被别的结构挡住时也看得出位置。只描外沿，不改组织本身的颜色。
    // 看得到剖面时，金边贴着切面走：藏在别的切面后头的部分不描，免得线和眼前的切口对不上。
    const isWebGL2 = typeof WebGL2RenderingContext !== 'undefined' && context instanceof WebGL2RenderingContext;
    const mask = new T.WebGLRenderTarget(1, 1, {stencilBuffer:true, samples:isWebGL2 ? 4 : 0});
    const flat = new T.MeshBasicMaterial({side:T.DoubleSide, depthTest:false, toneMapped:false});
    const counters = [T.BackSide, T.FrontSide].map(side => tally(side, new T.Plane()));
    const [own, other] = [0xffffff, 0].map(color =>
      new T.MeshBasicMaterial({color, side:T.DoubleSide, depthTest:false, toneMapped:false, ...fillInside}));
    const edge = new T.Mesh(new T.PlaneGeometry(2,2), new T.ShaderMaterial({
      transparent:true, depthTest:false, depthWrite:false, toneMapped:false,
      uniforms:{mask:{value:mask.texture}, reach:{value:new T.Vector2()}},
      vertexShader:'varying vec2 p; void main(){ p = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader:`uniform sampler2D mask; uniform vec2 reach; varying vec2 p;
        void main(){
          float ring = 0.;
          for (int i = 0; i < 12; i++) {
            float a = float(i) * .5236;
            ring += texture2D(mask, p + reach * vec2(cos(a), sin(a))).r / 12.;
          }
          gl_FragColor = vec4(.89, .69, .39, smoothstep(.02, .4, ring) * (1. - texture2D(mask, p).r));
        }`
    }));
    edge.frustumCulled = false;
    const overlay = new T.Scene();
    overlay.add(edge);
    function outline(width, height, part) {
      const ratio = renderer.getPixelRatio(), W = Math.round(width*ratio), H = Math.round(height*ratio);
      const w = W / shown.length, facing = camera.getWorldDirection(face).dot(normal) > 0;
      if (mask.width !== W || mask.height !== H) mask.setSize(W, H);
      edge.material.uniforms.reach.value.set(1.5*ratio/W, 1.5*ratio/H);
      mask.scissorTest = true;
      camera.layers.set(1);
      shown.forEach((model,i) => {
        mask.viewport.set(i*w,0,w,H);
        mask.scissor.set(i*w,0,w,H);
        renderer.setRenderTarget(mask);
        const target = model.entries.find(e => e.part === part), worn = [];
        const wear = (mesh, material) => {
          worn.push([mesh, mesh.material]);
          mesh.material = material;
          mesh.layers.enable(1);
        };
        if (target) {
          flat.clippingPlanes = target.mesh.material.clippingPlanes;
          wear(target.mesh, flat);
        }
        for (const e of target && facing ? model.entries : []) {
          if (!e.cut?.group.visible) continue;
          counters.forEach((counter, n) => {
            counter.clippingPlanes = [model.plane];
            wear(e.cut.group.children[n], counter);
          });
          wear(e.cut.cap, e === target ? own : other);
        }
        // 这一侧没有该结构也要画一遍空的，把上一次的遮罩清掉。
        renderer.render(model.scene, camera);
        for (const [mesh, material] of worn) {
          mesh.material = material;
          mesh.layers.disable(1);
        }
      });
      camera.layers.set(0);
      renderer.setRenderTarget(null);
      renderer.setViewport(0,0,width,height);
      renderer.autoClear = false;
      renderer.render(overlay, camera);
      renderer.autoClear = true;
    }
    // 第一帧上屏前先空跑一遍描边，首次点选就不必等着色器编译。
    let warm = false;
    function warmUp(width, height) {
      warm = true;
      const entry = shown[0].entries.find(e => e.cut) || shown[0].entries[0], group = entry.cut?.group;
      const was = group?.visible;
      if (group) group.visible = true;
      outline(width, height, entry.part);
      if (group) group.visible = was;
    }

    const normal = new T.Vector3(0,0,-1), face = new T.Vector3();
    function locate(e) {
      if (!shown.length || !$('loading').hidden) return null;
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width * shown.length;
      const y = (e.clientY - rect.top) / rect.height;
      const model = shown[Math.floor(x)];
      if (!model || y < 0 || y > 1) return null;
      ray.setFromCamera(new T.Vector2((x % 1) * 2 - 1, 1 - y * 2), camera);
      const all = ray.intersectObject(model.root, true);
      const hits = all.filter(hit => hit.object.material.clippingPlanes[0].distanceToPoint(hit.point) >= 0);
      const hit = hits.find(h => !h.object.material.transparent || h.object.material.opacity >= .5) || hits[0];
      let entry = model.entries.find(item => item.mesh === hit?.object);
      // 剖面是填出来的平面，射线会从中穿过去点到后面的结构。
      // 剖面之后的交点数为奇数，说明这一点在该组织内部，点中的就是它的切面。
      if (depth > 0 && ray.ray.direction.dot(normal) > 0 && ray.ray.intersectPlane(model.plane, face)) {
        const at = face.distanceTo(ray.ray.origin);
        if (!hit || at < hit.distance) {
          const solid = model.entries.find(item => item.cut?.group.visible &&
            all.filter(h => h.object === item.mesh && h.distance > at).length % 2);
          if (solid) entry = solid;
        }
      }
      return entry ? {entry, model} : null;
    }
    function pick(e) {
      const found = locate(e);
      choose(found?.entry, found?.model.id);
    }

    // 指到哪里就报哪里的名字，光标同时从抓手换成指针。
    const tag = $('probe');
    let aim = null, aiming = 0;
    function probe(e) {
      const entry = e && locate(e)?.entry || null;
      canvas.classList.toggle('aim', !!entry);
      tag.hidden = !entry;
      if (entry) {
        const rect = canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
        tag.textContent = entry.info[0];
        tag.style.transform = 'translate(' + Math.round(x > rect.width - 150 ? x - tag.offsetWidth - 12 : x + 16) +
          'px,' + Math.round(Math.max(30, y - 30)) + 'px)';
      }
      if (hovered?.part === entry?.part) return;
      hovered = entry;
      redraw();
    }
    function stopProbe() {
      clearTimeout(aiming);
      aiming = 0;
      aim = null;
      if (hovered || !tag.hidden) probe(null);
    }
    canvas.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      if (e.buttons) return stopProbe();
      aim = e;
      aiming ||= setTimeout(() => { aiming = 0; if (aim) probe(aim); }, 40);
    });
    canvas.addEventListener('pointerleave', stopProbe);

    // 滚轮只在指针停在模型上时缩放。页面正滚着经过这里，或者已经缩回全貌，就让页面继续滚。
    let scrolled = -1e4, zoomed = -1e4;
    addEventListener('scroll', () => { scrolled = performance.now(); }, {passive:true});
    $('viewport').addEventListener('wheel', e => {
      const now = performance.now();
      if (!e.ctrlKey && now - scrolled < 260) return e.stopPropagation();
      if (e.ctrlKey || e.deltaY < 0 || camera.zoom > orbit.minZoom + .001) { zoomed = now; return; }
      e.stopPropagation();
      // 缩小手势的惯性尾巴到此为止，不顺势带走页面。
      if (now - zoomed < 180) { zoomed = now; e.preventDefault(); }
    }, {capture:true, passive:false});

    let pointer;
    canvas.addEventListener('pointerdown', e => {
      pointer = e.isPrimary && !e.button ? {id:e.pointerId, x:e.clientX, y:e.clientY} : null;
    });
    canvas.addEventListener('pointercancel', () => { pointer = null; });
    canvas.addEventListener('pointerup', e => {
      if (pointer?.id === e.pointerId && Math.hypot(e.clientX-pointer.x, e.clientY-pointer.y) < 5) pick(e);
      pointer = null;
    });
    canvas.addEventListener('keydown', e => {
      const pos = new T.Spherical().setFromVector3(camera.position);
      switch (e.key) {
        case 'ArrowLeft': pos.theta -= 0.16; break;
        case 'ArrowRight': pos.theta += 0.16; break;
        case 'ArrowUp': pos.phi -= 0.16; break;
        case 'ArrowDown': pos.phi += 0.16; break;
        case '+': case '=': camera.zoom = Math.min(orbit.maxZoom, camera.zoom * 1.15); break;
        case '-': camera.zoom = Math.max(orbit.minZoom, camera.zoom / 1.15); break;
        default: return;
      }
      e.preventDefault();
      pos.phi = T.MathUtils.clamp(pos.phi, 0.01, Math.PI - 0.01);
      flight = null;
      camera.position.setFromSpherical(pos);
      settleOrbit();
      redraw();
    });
    orbit.addEventListener('start', () => { flight = null; });
    orbit.addEventListener('change', redraw);
    new ResizeObserver(redraw).observe(canvas);
    new IntersectionObserver(entries => {
      visible = entries[entries.length-1].isIntersecting;
      if (visible) redraw();
    }).observe(canvas);
    document.addEventListener('visibilitychange', redraw);
    canvas.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      lost = true;
      $('loading').hidden = false;
      $('bar').hidden = $('retry').hidden = true;
      $('message').textContent = '图形显示暂时中断，请稍候或刷新页面。';
    });
    canvas.addEventListener('webglcontextrestored', () => {
      environment.dispose();
      environment = makeEnvironment();
      for (const model of pool.values()) model.scene.environment = environment.texture;
      lost = warm = false;
      redraw();
    });
    return {load, redraw, reset:resetView, clear, holds:ids => ids.every(id => pool.has(id))};
  }

  display();
})();
