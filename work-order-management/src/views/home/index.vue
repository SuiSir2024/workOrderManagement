<template>
  <section class="home-wrap">
    <header class="page-header">
      <div class="page-header-text">
        <h1 class="page-title">工单管理</h1>
        <p class="page-subtitle">
          欢迎回来,
          <span class="username">{{ username }}</span>
        </p>
      </div>
      <a-space :size="12" align="center">
        <a-tag :color="isAdmin ? 'blue' : 'default'">
          {{ isAdmin ? '管理员' : '用户' }}
        </a-tag>
        <a-button @click="handleLogout">退出</a-button>
      </a-space>
    </header>

    <div class="content-grid">
      <a-card class="panel panel-table" title="工单列表" :bordered="false">
        <div class="table-area">
          <a-table
            :columns="tableColumns"
            :data-source="workOrders"
            :pagination="false"
            row-key="id"
            bordered
            size="middle"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.dataIndex === 'overtime'">
                <a-tag :color="record.overtime ? 'orange' : 'default'">
                  {{ record.overtime ? 'Yes' : 'No' }}
                </a-tag>
              </template>
              <template v-else-if="column.dataIndex === 'hours'">
                <span class="hours-cell">{{ Number(record.hours).toFixed(2) }}</span>
              </template>
              <template v-else-if="column.dataIndex === 'action'">
                <a-button danger size="small" @click="handleDelete(record.id)">删除</a-button>
              </template>
            </template>
          </a-table>
        </div>
      </a-card>

      <a-card class="panel panel-chart" title="项目工时分配" :bordered="false">
        <div ref="chartRef" class="chart"></div>
      </a-card>
    </div>
  </section>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { authState, logout as authLogout } from '../../stores/auth'

const router = useRouter()

const username = computed(() => authState.user?.username ?? '')
const role = computed(() => authState.user?.role ?? 'user')

const workOrders = ref([
  {
    id: '001',
    project: 'Road Project A',
    overtime: true,
    hours: 3.5,
    created_at: '2024-04-10 10:30'
  },
  {
    id: '002',
    project: 'Bridge Maintenance B',
    overtime: false,
    hours: 2,
    created_at: '2024-04-09 13:00'
  },
  {
    id: '003',
    project: 'Pipeline Fix C',
    overtime: true,
    hours: 4.5,
    created_at: '2024-04-08 08:00'
  },
  {
    id: '004',
    project: 'Bridge Maintenance B',
    overtime: true,
    hours: 3,
    created_at: '2024-04-07 16:45'
  },
  {
    id: '005',
    project: 'Tunnel Cleaning D',
    overtime: false,
    hours: 8.1,
    created_at: '2024-04-03 11:43'
  }
])

const isAdmin = computed(() => role.value === 'admin')

function handleLogout() {
  authLogout()
  router.push({ name: 'Login' })
}
const chartRef = ref(null)
let chartInstance = null

const tableColumns = computed(() => {
  const baseColumns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      align: 'center',
      width: 70
    },
    {
      title: '项目',
      dataIndex: 'project',
      key: 'project',
      align: 'left',
      ellipsis: true,
      width: 140
    },
    {
      title: '是否加班',
      dataIndex: 'overtime',
      key: 'overtime',
      align: 'center',
      width: 80
    },
    {
      title: '工时',
      dataIndex: 'hours',
      key: 'hours',
      align: 'center',
      width: 80,
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      align: 'center',
      width: 160
    }
  ]

  if (isAdmin.value) {
    baseColumns.push({
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      width: 110,
      align: 'center'
    })
  }

  return baseColumns
})

const projectHours = computed(() => {
  const map = new Map()
  workOrders.value.forEach((item) => {
    const total = map.get(item.project) || 0
    map.set(item.project, Number((total + item.hours).toFixed(2)))
  })

  return Array.from(map.entries()).map(([project, hours]) => ({
    project,
    hours
  }))
})

function drawChart() {
  if (!chartRef.value) return

  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }

  chartInstance.setOption({
    color: ['#1677ff'],
    title: {
      show: false
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    grid: {
      left: 48,
      right: 16,
      top: 16,
      bottom: 48,
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: projectHours.value.map((item) => item.project),
      axisLine: { lineStyle: { color: '#d9d9d9' } },
      axisTick: { show: false },
      axisLabel: {
        interval: 0,
        rotate: 22,
        color: 'rgba(0,0,0,0.65)',
        fontSize: 11
      }
    },
    yAxis: {
      type: 'value',
      name: 'Hours',
      nameTextStyle: { color: 'rgba(0,0,0,0.45)', padding: [0, 0, 0, 8] },
      splitLine: { lineStyle: { type: 'dashed', color: '#f0f0f0' } },
      axisLabel: { color: 'rgba(0,0,0,0.45)' }
    },
    series: [
      {
        type: 'bar',
        barMaxWidth: 48,
        data: projectHours.value.map((item) => item.hours),
        itemStyle: {
          borderRadius: [4, 4, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#4096ff' },
            { offset: 1, color: '#1677ff' }
          ])
        }
      }
    ]
  })
}

function handleDelete(id) {
  if (!isAdmin.value) return
  workOrders.value = workOrders.value.filter((item) => item.id !== id)
}

function handleResize() {
  if (chartInstance) {
    chartInstance.resize()
  }
}

watch(
  projectHours,
  async () => {
    await nextTick()
    drawChart()
  },
  { deep: true }
)

onMounted(() => {
  drawChart()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
})
</script>

<style scoped lang="less">
@panel-radius: 12px;
@panel-shadow: 0 1px 2px rgba(0, 0, 0, 0.03), 0 4px 16px rgba(15, 23, 42, 0.06);

.home-wrap {
  max-width: 1280px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 24px;
  padding-bottom: 4px;
}

.page-title {
  margin: 0 0 6px;
  font-size: 24px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.88);
  line-height: 1.25;
  letter-spacing: -0.02em;
}

.page-subtitle {
  margin: 0;
  font-size: 14px;
  color: rgba(0, 0, 0, 0.45);
}

.username {
  color: rgba(0, 0, 0, 0.65);
  font-weight: 500;
}

.content-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(320px, 0.85fr);
  gap: 20px;
  align-items: stretch;
}

.panel {
  border-radius: @panel-radius;
  box-shadow: @panel-shadow;

  :deep(.ant-card-head) {
    min-height: 48px;
    padding: 0 20px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  }

  :deep(.ant-card-head-title) {
    padding: 14px 0;
    font-size: 16px;
    font-weight: 600;
  }

  :deep(.ant-card-body) {
    padding: 16px 20px 20px;
  }
}

.panel-chart :deep(.ant-card-body) {
  padding-top: 8px;
}

.table-area {
  overflow-x: auto;

  :deep(.ant-table-thead > tr > th) {
    background: #fafafa;
    color: rgba(0, 0, 0, 0.88);
    font-weight: 600;
  }

  :deep(.ant-table-tbody > tr:hover > td) {
    background: #f5f9ff;
  }
}

.hours-cell {
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.88);
}

.chart {
  width: 100%;
  height: 400px;
  min-height: 280px;
}

@media (max-width: 1024px) {
  .content-grid {
    grid-template-columns: 1fr;
  }

  .chart {
    height: 340px;
  }
}
</style>
