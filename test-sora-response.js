// 测试Sora模型响应处理的脚本

// 模拟Sora模型的响应数据
const mockSoraResponse = {
  "model": "sora",
  "generations": [
    {
      "object": "video.generation",
      "id": "gen_01k35b9328ep1tz21da6gfmfbb",
      "job_id": "task_01k35b8pnafthvddjadmy54abm",
      "created_at": 1755747491,
      "width": 480,
      "height": 480,
      "n_seconds": 5,
      "prompt": "我昨天做了一个很奇怪的梦 我梦见自己在天空中飞翔，周围都是星星 感觉很自由，很快乐，没有任何束缚"
    }
  ],
  "task_id": "9bdf0405-254c-46dc-9699-f6b75cde0543",
  "task_status": "SUCCESS",
  "video_result": [
    {
      "url": "https://s3plus.vip.sankuai.com/aigc-public-resources/video-generation/9bdf0405-254c-46dc-9699-f6b75cde0543.mp4",
      "cover_image_url": null
    }
  ],
  "file_id": null
};

// 模拟任务状态查询响应
const mockStatusResponse = {
  "task_id": "9bdf0405-254c-46dc-9699-f6b75cde0543",
  "task_status": "SUCCESS",
  "video_result": [
    {
      "url": "https://s3plus.vip.sankuai.com/aigc-public-resources/video-generation/9bdf0405-254c-46dc-9699-f6b75cde0543.mp4",
      "cover_image_url": null
    }
  ]
};

function testTaskIdExtraction() {
  console.log('🧪 测试任务ID提取逻辑...\n');
  
  // 测试直接task_id字段
  if (mockSoraResponse.task_id) {
    console.log('✅ 直接获取到task_id:', mockSoraResponse.task_id);
  }
  
  // 测试generations字段中的job_id
  if (mockSoraResponse.generations && mockSoraResponse.generations.length > 0) {
    const jobId = mockSoraResponse.generations[0].job_id;
    console.log('✅ 从generations中获取到job_id:', jobId);
  }
  
  // 测试其他字段
  if (mockSoraResponse.id) {
    console.log('✅ 获取到id字段:', mockSoraResponse.id);
  }
  
  console.log('\n📋 推荐使用的任务ID优先级:');
  console.log('1. task_id (最高优先级)');
  console.log('2. generations[0].job_id (次优先级)');
  console.log('3. id (最低优先级)');
}

function testStatusProcessing() {
  console.log('\n🔍 测试状态处理逻辑...\n');
  
  const data = mockStatusResponse;
  
  // 检查Sora模型的特殊响应格式
  if (data.task_status === 'SUCCESS' && data.video_result && data.video_result.length > 0) {
    const videoUrl = data.video_result[0].url;
    console.log('✅ 任务完成，视频URL:', videoUrl);
    console.log('✅ 状态: SUCCESS');
    return {
      success: true,
      status: 'completed',
      videoUrl: videoUrl
    };
  } else if (data.task_status === 'PROCESSING' || data.task_status === 'PENDING') {
    console.log('⏳ 任务正在处理中...');
    return {
      success: true,
      status: 'processing'
    };
  } else if (data.task_status === 'FAILED' || data.task_status === 'ERROR') {
    console.log('❌ 任务失败');
    return {
      success: false,
      status: 'failed',
      error: '视频生成失败'
    };
  } else {
    console.log('❓ 未知状态:', data.task_status);
    return {
      success: true,
      status: data.task_status || 'unknown'
    };
  }
}

function testCompleteFlow() {
  console.log('\n🚀 测试完整流程...\n');
  
  // 步骤1: 提取任务ID
  console.log('📝 步骤1: 提取任务ID');
  let taskId = null;
  
  if (mockSoraResponse.task_id) {
    taskId = mockSoraResponse.task_id;
    console.log('✅ 使用task_id:', taskId);
  } else if (mockSoraResponse.generations && mockSoraResponse.generations.length > 0) {
    taskId = mockSoraResponse.generations[0].job_id;
    console.log('✅ 使用job_id:', taskId);
  } else if (mockSoraResponse.id) {
    taskId = mockSoraResponse.id;
    console.log('✅ 使用id:', taskId);
  }
  
  if (!taskId) {
    console.error('❌ 无法获取任务ID');
    return;
  }
  
  // 步骤2: 查询任务状态
  console.log('\n🔍 步骤2: 查询任务状态');
  const statusResult = testStatusProcessing();
  
  // 步骤3: 处理结果
  console.log('\n📊 步骤3: 处理结果');
  if (statusResult.success && statusResult.status === 'completed') {
    console.log('🎉 视频生成成功!');
    console.log('📹 视频URL:', statusResult.videoUrl);
    console.log('🆔 任务ID:', taskId);
  } else if (statusResult.status === 'processing') {
    console.log('⏳ 任务仍在处理中，需要继续轮询...');
  } else {
    console.log('❌ 任务处理失败:', statusResult.error);
  }
}

// 运行测试
console.log('🎬 Sora模型响应处理测试\n');
console.log('📋 模拟响应数据:');
console.log(JSON.stringify(mockSoraResponse, null, 2));

testTaskIdExtraction();
testStatusProcessing();
testCompleteFlow();

console.log('\n🎯 测试完成!');
