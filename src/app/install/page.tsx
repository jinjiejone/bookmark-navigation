/**
 * 安装向导页面
 * 提供类似传统PHP应用的安装体验，引导用户完成数据库配置和管理员账户设置
 */
"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, XCircle, Loader2 } from "lucide-react"

export default function InstallPage() {
  // 安装步骤
  const [currentStep, setCurrentStep] = useState(1)
  const totalSteps = 5
  
  // 数据库配置
  const [dbConfig, setDbConfig] = useState({
    host: "localhost",
    port: "3306",
    database: "",
    username: "",
    password: "",
    prefix: "nav_"
  })
  
  // 管理员账户
  const [adminAccount, setAdminAccount] = useState({
    username: "",
    password: "",
    confirmPassword: "",
    email: ""
  })
  
  // 系统状态
  const [systemStatus, setSystemStatus] = useState({
    requirements: {
      php: false,
      mysql: false,
      writePermission: false
    },
    dbConnection: false,
    dbTables: false,
    adminCreated: false
  })
  
  // 加载状态
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  
  // 检查系统要求
  const checkRequirements = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/install', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'checkRequirements' }),
      })
      
      const data = await response.json()
      
      if (data.success) {
        setSystemStatus(prev => ({
          ...prev,
          requirements: data.data.requirements
        }))
        setCurrentStep(2)
      } else {
        setError(data.error || "检查系统要求失败")
      }
    } catch (err) {
      setError("检查系统要求失败: " + (err as Error).message)
    } finally {
      setIsLoading(false)
    }
  }
  
  // 测试数据库连接
  const testDbConnection = async () => {
    setIsLoading(true)
    setError("")
    
    try {
      if (!dbConfig.database || !dbConfig.username) {
        setError("请填写数据库名称和用户名")
        setIsLoading(false)
        return
      }
      
      const response = await fetch('/api/install', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          action: 'testDbConnection',
          ...dbConfig
        }),
      })
      
      const data = await response.json()
      
      if (data.success) {
        setSystemStatus(prev => ({
          ...prev,
          dbConnection: true
        }))
        setCurrentStep(3)
      } else {
        setError(data.error || "数据库连接失败")
      }
    } catch (err) {
      setError("数据库连接失败: " + (err as Error).message)
    } finally {
      setIsLoading(false)
    }
  }
  
  // 创建数据库表
  const createDbTables = async () => {
    setIsLoading(true)
    setError("")
    
    try {
      const response = await fetch('/api/install', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          action: 'createDbTables',
          ...dbConfig
        }),
      })
      
      const data = await response.json()
      
      if (data.success) {
        setSystemStatus(prev => ({
          ...prev,
          dbTables: true
        }))
        setCurrentStep(4)
      } else {
        setError(data.error || "创建数据库表失败")
      }
    } catch (err) {
      setError("创建数据库表失败: " + (err as Error).message)
    } finally {
      setIsLoading(false)
    }
  }
  
  // 创建管理员账户
  const createAdminAccount = async () => {
    setIsLoading(true)
    setError("")
    
    // 验证表单
    if (!adminAccount.username || !adminAccount.password || !adminAccount.email) {
      setError("请填写所有必填字段")
      setIsLoading(false)
      return
    }
    
    if (adminAccount.password !== adminAccount.confirmPassword) {
      setError("两次输入的密码不一致")
      setIsLoading(false)
      return
    }
    
    try {
      const response = await fetch('/api/install', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          action: 'createAdminAccount',
          dbConfig,
          adminAccount
        }),
      })
      
      const data = await response.json()
      
      if (data.success) {
        // 标记安装完成
        await fetch('/api/install/complete', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            dbConfig,
            adminAccount: {
              username: adminAccount.username,
              email: adminAccount.email
            }
          }),
        })
        
        setSystemStatus(prev => ({
          ...prev,
          adminCreated: true
        }))
        setSuccess("安装完成！您现在可以使用管理员账户登录后台。")
        setCurrentStep(5) // 跳转到完成页面
      } else {
        setError(data.error || "创建管理员账户失败")
      }
    } catch (err) {
      setError("创建管理员账户失败: " + (err as Error).message)
    } finally {
      setIsLoading(false)
    }
  }
  
  // 渲染步骤1：欢迎页面
  const renderWelcomeStep = () => (
    <div className="text-center">
      <h1 className="text-3xl font-bold mb-4">欢迎使用书签导航系统</h1>
      <p className="text-gray-600 mb-8">本向导将帮助您完成系统的安装和配置</p>
      
      <div className="bg-blue-50 p-6 rounded-lg mb-8">
        <h2 className="text-xl font-semibold mb-4">安装前准备</h2>
        <ul className="text-left space-y-2">
          <li className="flex items-center">
            <CheckCircle className="text-green-500 mr-2" size={20} />
            <span>确保您的服务器已安装MySQL或MariaDB数据库</span>
          </li>
          <li className="flex items-center">
            <CheckCircle className="text-green-500 mr-2" size={20} />
            <span>确保网站目录具有写入权限</span>
          </li>
          <li className="flex items-center">
            <CheckCircle className="text-green-500 mr-2" size={20} />
            <span>准备好数据库连接信息</span>
          </li>
        </ul>
      </div>
      
      <Button 
        onClick={checkRequirements} 
        disabled={isLoading}
        className="px-8"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            正在检查系统要求...
          </>
        ) : "开始安装"}
      </Button>
    </div>
  )
  
  // 渲染步骤2：数据库配置
  const renderDbConfigStep = () => (
    <div>
      <h2 className="text-2xl font-bold mb-6">数据库配置</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
          <Label htmlFor="dbHost">数据库主机</Label>
          <Input
            id="dbHost"
            value={dbConfig.host}
            onChange={(e) => setDbConfig({...dbConfig, host: e.target.value})}
            placeholder="localhost"
          />
        </div>
        <div>
          <Label htmlFor="dbPort">数据库端口</Label>
          <Input
            id="dbPort"
            value={dbConfig.port}
            onChange={(e) => setDbConfig({...dbConfig, port: e.target.value})}
            placeholder="3306"
          />
        </div>
        <div>
          <Label htmlFor="dbName">数据库名称 *</Label>
          <Input
            id="dbName"
            value={dbConfig.database}
            onChange={(e) => setDbConfig({...dbConfig, database: e.target.value})}
            placeholder="bookmark_nav"
            required
          />
        </div>
        <div>
          <Label htmlFor="dbUser">数据库用户名 *</Label>
          <Input
            id="dbUser"
            value={dbConfig.username}
            onChange={(e) => setDbConfig({...dbConfig, username: e.target.value})}
            placeholder="root"
            required
          />
        </div>
        <div>
          <Label htmlFor="dbPass">数据库密码</Label>
          <Input
            id="dbPass"
            type="password"
            value={dbConfig.password}
            onChange={(e) => setDbConfig({...dbConfig, password: e.target.value})}
            placeholder="••••••••"
          />
        </div>
        <div>
          <Label htmlFor="dbPrefix">表前缀</Label>
          <Input
            id="dbPrefix"
            value={dbConfig.prefix}
            onChange={(e) => setDbConfig({...dbConfig, prefix: e.target.value})}
            placeholder="nav_"
          />
        </div>
      </div>
      
      <div className="flex justify-between">
        <Button 
          variant="outline" 
          onClick={() => setCurrentStep(1)}
        >
          上一步
        </Button>
        <Button 
          onClick={testDbConnection} 
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              正在测试连接...
            </>
          ) : "测试连接并继续"}
        </Button>
      </div>
    </div>
  )
  
  // 渲染步骤3：创建数据库表
  const renderCreateTablesStep = () => (
    <div>
      <h2 className="text-2xl font-bold mb-6">创建数据库表</h2>
      
      <div className="bg-gray-50 p-4 rounded-lg mb-6">
        <h3 className="font-semibold mb-2">即将创建以下数据表：</h3>
        <ul className="list-disc pl-5 space-y-1">
          <li>用户表 (users)</li>
          <li>分类表 (categories)</li>
          <li>导航表 (navigations)</li>
          <li>系统设置表 (system_settings)</li>
          <li>系统日志表 (system_logs)</li>
          <li>备份表 (backups)</li>
        </ul>
      </div>
      
      <div className="flex justify-between">
        <Button 
          variant="outline" 
          onClick={() => setCurrentStep(2)}
        >
          上一步
        </Button>
        <Button 
          onClick={createDbTables} 
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              正在创建数据表...
            </>
          ) : "创建数据表"}
        </Button>
      </div>
    </div>
  )
  
  // 渲染步骤4：创建管理员账户
  const renderAdminAccountStep = () => (
    <div>
      <h2 className="text-2xl font-bold mb-6">创建管理员账户</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
          <Label htmlFor="adminUser">管理员用户名 *</Label>
          <Input
            id="adminUser"
            value={adminAccount.username}
            onChange={(e) => setAdminAccount({...adminAccount, username: e.target.value})}
            placeholder="admin"
            required
          />
        </div>
        <div>
          <Label htmlFor="adminEmail">管理员邮箱 *</Label>
          <Input
            id="adminEmail"
            type="email"
            value={adminAccount.email}
            onChange={(e) => setAdminAccount({...adminAccount, email: e.target.value})}
            placeholder="admin@example.com"
            required
          />
        </div>
        <div>
          <Label htmlFor="adminPass">管理员密码 *</Label>
          <Input
            id="adminPass"
            type="password"
            value={adminAccount.password}
            onChange={(e) => setAdminAccount({...adminAccount, password: e.target.value})}
            placeholder="••••••••"
            required
          />
        </div>
        <div>
          <Label htmlFor="adminConfirmPass">确认密码 *</Label>
          <Input
            id="adminConfirmPass"
            type="password"
            value={adminAccount.confirmPassword}
            onChange={(e) => setAdminAccount({...adminAccount, confirmPassword: e.target.value})}
            placeholder="••••••••"
            required
          />
        </div>
      </div>
      
      <div className="flex justify-between">
        <Button 
          variant="outline" 
          onClick={() => setCurrentStep(3)}
        >
          上一步
        </Button>
        <Button 
          onClick={createAdminAccount} 
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              正在创建账户...
            </>
          ) : "完成安装"}
        </Button>
      </div>
    </div>
  )
  
  // 渲染完成页面
  const renderCompleteStep = () => (
    <div className="text-center">
      <CheckCircle className="text-green-500 mx-auto mb-4" size={64} />
      <h1 className="text-3xl font-bold mb-4">安装完成！</h1>
      <p className="text-gray-600 mb-8">您的书签导航系统已成功安装</p>
      
      <div className="bg-green-50 p-6 rounded-lg mb-8">
        <h2 className="text-xl font-semibold mb-4">接下来您可以：</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
          <div className="bg-white p-4 rounded-lg">
            <h3 className="font-semibold mb-2">访问前台网站</h3>
            <p className="text-sm text-gray-600 mb-3">点击下方按钮访问您的书签导航网站</p>
            <Button className="w-full" onClick={() => window.location.href = '/'}>访问网站</Button>
          </div>
          <div className="bg-white p-4 rounded-lg">
            <h3 className="font-semibold mb-2">登录管理后台</h3>
            <p className="text-sm text-gray-600 mb-3">使用您创建的管理员账户登录后台管理</p>
            <Button variant="outline" className="w-full" onClick={() => window.location.href = '/admin'}>登录后台</Button>
          </div>
        </div>
      </div>
      
      <Alert>
        <AlertDescription>
          <strong>重要提示：</strong>安装完成后，建议删除 install 目录或重命名，以提高系统安全性。
        </AlertDescription>
      </Alert>
    </div>
  )
  
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-center">书签导航系统安装向导</CardTitle>
          <CardDescription className="text-center">
            步骤 {currentStep} / {totalSteps}
          </CardDescription>
          <Progress value={(currentStep / totalSteps) * 100} className="w-full" />
        </CardHeader>
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          {success && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}
          
          {currentStep === 1 && renderWelcomeStep()}
          {currentStep === 2 && renderDbConfigStep()}
          {currentStep === 3 && renderCreateTablesStep()}
          {currentStep === 4 && renderAdminAccountStep()}
          {currentStep === 5 && renderCompleteStep()}
        </CardContent>
      </Card>
    </div>
  )
}