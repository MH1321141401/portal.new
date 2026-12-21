const PROJECT_STATUS = ['Planning','In Progress','On Hold','Completed'];
App.register({ id: 'projects', title: 'Projects', icon: 'folder-kanban', one: 'project',
  views: Object.fromEntries(PROJECT_STATUS.map(s => [s, r => r.status === s])),
  fields: [['title','Project name','text'],['description','Description','area'],['category','Category','text'],['status','Status','select',PROJECT_STATUS],['start','Start date','date'],['due','Target date','date'],['progress','Progress %','number'],['url','Project URL','url'],['tech','Technologies','text'],['notes','Additional notes','area']] });
