-- IA Modelos 3D – plugin do Roblox Studio (liga ao servidor Forja 3D em localhost)
-- Instalação: copia este ficheiro para a pasta de plugins (Studio > Plugins > Plugins Folder).
local HttpService=game:GetService("HttpService")
local CHS=game:GetService("ChangeHistoryService")
local Selection=game:GetService("Selection")
local URL="http://localhost:3030"
local S=4 -- studs por unidade do modelo
local MAT={wood=Enum.Material.Wood,metal=Enum.Material.Metal,gold=Enum.Material.Metal,stone=Enum.Material.Slate,brick=Enum.Material.Brick,grass=Enum.Material.Grass,fabric=Enum.Material.Fabric,plastic=Enum.Material.SmoothPlastic,glass=Enum.Material.Glass}
local function n(t,i,d) return tonumber(t and t[i]) or d end

local function part(parent,cf,size,p,shape)
	local x=Instance.new("Part")
	x.Anchored=true x.TopSurface=Enum.SurfaceType.Smooth x.BottomSurface=Enum.SurfaceType.Smooth
	if shape then x.Shape=shape end
	x.Size=size x.CFrame=cf
	x.Material=MAT[p.material] or Enum.Material.SmoothPlastic
	local ok,c=pcall(Color3.fromHex,tostring(p.color or "#aaaaaa"))
	x.Color=ok and c or Color3.fromRGB(170,170,170)
	if p.material=="glass" then x.Transparency=0.6 end
	x.Name=tostring(p.name or p.type or "Parte")
	x.Parent=parent
end

local function buildModel(spec)
	local model=Instance.new("Model")
	model.Name=tostring(spec.name or "Modelo IA")
	local count=0
	for _,p in ipairs(spec.parts or {}) do
		local s=p.size or {1,1,1}
		local r=p.rot or {0,0,0}
		local base=CFrame.new(n(p.pos,1,0)*S,n(p.pos,2,0)*S,n(p.pos,3,0)*S)*CFrame.Angles(math.rad(n(r,1,0)),math.rad(n(r,2,0)),math.rad(n(r,3,0)))
		local t=p.type
		if t=="sphere" then
			local d=n(s,1,.5)*2*S
			part(model,base,Vector3.new(d,d,d),p,Enum.PartType.Ball)
		elseif t=="cylinder" then
			local rad=math.max(n(s,1,.5),n(s,2,.5))*2*S
			part(model,base*CFrame.Angles(0,0,math.pi/2),Vector3.new(n(s,3,1)*S,rad,rad),p,Enum.PartType.Cylinder)
		elseif t=="cone" then
			local R,H,L=n(s,1,.5),n(s,2,1),6
			for i=0,L-1 do -- cone aproximado com discos empilhados
				local lh=H/L
				local rad=R*(1-(i+.5)/L)*2*S
				local y=(-H/2+lh*(i+.5))*S
				part(model,base*CFrame.new(0,y,0)*CFrame.Angles(0,0,math.pi/2),Vector3.new(lh*S*1.02,rad,rad),p,Enum.PartType.Cylinder)
			end
		elseif t=="torus" then
			local R,r2,N=n(s,1,.5)*S,n(s,2,.1)*S,16
			for i=0,N-1 do -- anel feito de blocos
				local a=i/N*math.pi*2
				part(model,base*CFrame.new(math.cos(a)*R,math.sin(a)*R,0)*CFrame.Angles(0,0,a+math.pi/2),Vector3.new(2*math.pi*R/N*1.08,r2*2,r2*2),p)
			end
		elseif t=="capsule" then
			local r2,len=n(s,1,.3),n(s,2,1)
			part(model,base*CFrame.Angles(0,0,math.pi/2),Vector3.new((len+2*r2)*S,r2*2*S,r2*2*S),p,Enum.PartType.Cylinder)
		elseif t=="lathe" and p.pts then -- perfil revolucionado: discos empilhados
			for i=1,#p.pts-1 do
				local a,b=p.pts[i],p.pts[i+1]
				local h=math.abs(n(b,2,0)-n(a,2,0))
				local rad=(n(a,1,0)+n(b,1,0))
				if h>0.02 and rad>0.02 then
					part(model,base*CFrame.new(0,(n(a,2,0)+n(b,2,0))/2*S,0)*CFrame.Angles(0,0,math.pi/2),Vector3.new(h*S,rad*S,rad*S),p,Enum.PartType.Cylinder)
				end
			end
		elseif t=="tube" and p.pts then -- caminho: cilindros entre pontos
			local rad=n(s,1,.05)*2*S
			for i=1,#p.pts-1 do
				local A=Vector3.new(n(p.pts[i],1,0),n(p.pts[i],2,0),n(p.pts[i],3,0))*S
				local B=Vector3.new(n(p.pts[i+1],1,0),n(p.pts[i+1],2,0),n(p.pts[i+1],3,0))*S
				local len=(B-A).Magnitude
				if len>0.05 then
					local mid=base:PointToWorldSpace((A+B)/2)
					part(model,CFrame.lookAt(mid,base:PointToWorldSpace(B))*CFrame.Angles(0,math.pi/2,0),Vector3.new(len,rad,rad),p,Enum.PartType.Cylinder)
				end
			end
		elseif t=="extrude" and p.pts then -- contorno: aproximado pelo retângulo envolvente
			local x0,x1,y0,y1=1e9,-1e9,1e9,-1e9
			for _,q in ipairs(p.pts) do x0=math.min(x0,n(q,1,0)) x1=math.max(x1,n(q,1,0)) y0=math.min(y0,n(q,2,0)) y1=math.max(y1,n(q,2,0)) end
			part(model,base*CFrame.new((x0+x1)/2*S,(y0+y1)/2*S,0),Vector3.new((x1-x0)*S,(y1-y0)*S,math.max(n(s,1,.1),.05)*S),p)
		else
			part(model,base,Vector3.new(n(s,1,1),n(s,2,1),n(s,3,1))*S,p)
		end
		count+=1
	end
	local cf,size=model:GetBoundingBox() -- pousa o modelo no chão, junto à origem
	model:PivotTo(model:GetPivot()+Vector3.new(-cf.X,size.Y/2-cf.Y,-cf.Z))
	model.Parent=workspace
	Selection:Set({model})
	CHS:SetWaypoint("IA Modelos: "..model.Name)
	return model.Name,count
end

-- Interface
local gui=plugin:CreateDockWidgetPluginGui("IAModelosPanel",DockWidgetPluginGuiInfo.new(Enum.InitialDockState.Right,true,false,300,340,260,240))
gui.Title="IA Modelos 3D"
local root=Instance.new("Frame")
root.Size=UDim2.fromScale(1,1) root.BackgroundColor3=Color3.fromRGB(27,26,46) root.BorderSizePixel=0 root.Parent=gui
local pad=Instance.new("UIPadding") pad.PaddingTop=UDim.new(0,14) pad.PaddingLeft=UDim.new(0,14) pad.PaddingRight=UDim.new(0,14) pad.Parent=root
local list=Instance.new("UIListLayout") list.Padding=UDim.new(0,10) list.SortOrder=Enum.SortOrder.LayoutOrder list.Parent=root

local function text(order,str,size,color,height,font)
	local l=Instance.new("TextLabel")
	l.LayoutOrder=order l.Size=UDim2.new(1,0,0,height) l.BackgroundTransparency=1
	l.Text=str l.TextSize=size l.TextColor3=color l.Font=font or Enum.Font.Gotham
	l.TextXAlignment=Enum.TextXAlignment.Left l.TextYAlignment=Enum.TextYAlignment.Top l.TextWrapped=true
	l.Parent=root
	return l
end
text(1,"Forja 3D",20,Color3.fromRGB(236,233,255),26,Enum.Font.GothamBold)
local statusLbl=text(2,"Desligado",14,Color3.fromRGB(255,122,144),20)
local btn=Instance.new("TextButton")
btn.LayoutOrder=3 btn.Size=UDim2.new(1,0,0,36) btn.BackgroundColor3=Color3.fromRGB(255,180,84)
btn.Text="Ligar" btn.TextColor3=Color3.fromRGB(42,26,0) btn.Font=Enum.Font.GothamBold btn.TextSize=15 btn.Parent=root
Instance.new("UICorner",btn).CornerRadius=UDim.new(0,8)
local logLbl=text(4,"Abre a Forja 3D no browser (http://localhost:3030), cria um modelo e carrega em “Enviar para o Studio”.",13,Color3.fromRGB(167,163,207),120)

local lines={}
local function log(msg) table.insert(lines,1,msg) while #lines>5 do table.remove(lines) end logLbl.Text=table.concat(lines,"\n") end
local function setStatus(on,msg)
	statusLbl.Text=msg or (on and "Ligado" or "Desligado")
	statusLbl.TextColor3=on and Color3.fromRGB(94,234,212) or Color3.fromRGB(255,122,144)
end

local connected,token=false,0
local function loop(my)
	while connected and my==token do
		local ok,res=pcall(function() return HttpService:RequestAsync({Url=URL.."/api/roblox/poll",Method="GET"}) end)
		if not (connected and my==token) then break end
		if ok and res.Success then
			setStatus(true,"Ligado ao servidor")
			local okj,d=pcall(HttpService.JSONDecode,HttpService,res.Body)
			if okj and type(d)=="table" and d.parts then
				local okb,name,count=pcall(buildModel,d)
				log(okb and ("Criado: "..tostring(name).." ("..count.." peças)") or ("Erro: "..tostring(name)))
			end
		else
			setStatus(false,"Servidor não encontrado. Corre iniciar.bat")
		end
		task.wait(1.5)
	end
end
btn.Activated:Connect(function()
	connected=not connected token+=1
	btn.Text=connected and "Desligar" or "Ligar"
	if connected then setStatus(true,"A ligar…") task.spawn(loop,token) else setStatus(false) end
end)
plugin:CreateToolbar("IA Modelos"):CreateButton("IA Modelos","Abrir painel IA Modelos 3D","").Click:Connect(function() gui.Enabled=not gui.Enabled end)
